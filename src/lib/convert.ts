import { MAX_FILE_BYTES, MIME_BY_FORMAT, needsOpaqueBackground, type TargetFormat } from './formats';

/** Ceviri anahtarina karsilik gelen hata kodu; metin katmani UI'da eklenir. */
export type ConversionErrorCode = 'notImage' | 'tooLarge' | 'decode' | 'encode';

export class ConversionError extends Error {
	readonly code: ConversionErrorCode;

	constructor(code: ConversionErrorCode) {
		super(code);
		this.name = 'ConversionError';
		this.code = code;
	}
}

/** Dosya, kodlayiciya hic gitmeden once ucuz kontrollerden gecer. */
export function validateFile(file: File): ConversionErrorCode | null {
	// file.type, isletim sistemi uzantiyi tanimadiginda bos string olabilir;
	// bos tip reddedilmez, cozumleme asamasi zaten eleyecektir.
	if (file.type && !file.type.startsWith('image/')) return 'notImage';
	if (file.size > MAX_FILE_BYTES) return 'tooLarge';
	return null;
}

/**
 * Görseli bitmap olarak cozer. createImageBitmap her modern tarayicida var ve
 * <img> yolundan farkli olarak ana is parcacigini daha az mesgul eder; yoksa
 * Image nesnesine dusulur.
 */
async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
	if (typeof createImageBitmap === 'function') {
		try {
			return await createImageBitmap(file);
		} catch {
			/* bozuk ya da desteklenmeyen dosya: <img> yolu denenir */
		}
	}

	const url = URL.createObjectURL(file);
	try {
		return await new Promise<HTMLImageElement>((resolve, reject) => {
			const img = new Image();
			img.onload = () => resolve(img);
			img.onerror = () => reject(new ConversionError('decode'));
			img.src = url;
		});
	} finally {
		// Cozumleme bittiginde adres serbest birakilir; blob verisi bitmap'e
		// kopyalandigi icin sonrasinda gerekmiyor.
		URL.revokeObjectURL(url);
	}
}

function dimensions(source: ImageBitmap | HTMLImageElement): { width: number; height: number } {
	if ('naturalWidth' in source) {
		return { width: source.naturalWidth, height: source.naturalHeight };
	}
	return { width: source.width, height: source.height };
}

function toBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
	return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}

export interface ConversionResult {
	blob: Blob;
	width: number;
	height: number;
}

export async function convertImage(
	file: File,
	format: TargetFormat,
	quality = 0.92
): Promise<ConversionResult> {
	const invalid = validateFile(file);
	if (invalid) throw new ConversionError(invalid);

	const source = await decode(file);
	try {
		const { width, height } = dimensions(source);
		if (!width || !height) throw new ConversionError('decode');

		if (format === 'gif' || format === 'ico' || format === 'pdf') {
			const { encodeImage } = await import('./encodeImage');
			const blob = await encodeImage(file, source, width, height, format);
			return { blob, width: 0, height: 0 };
		}

		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new ConversionError('encode');

		if (needsOpaqueBackground(format)) {
			ctx.fillStyle = '#ffffff';
			ctx.fillRect(0, 0, width, height);
		}
		ctx.drawImage(source, 0, 0);

		const mime = MIME_BY_FORMAT[format];
		const blob = await toBlob(canvas, mime, quality);
		// Desteklenmeyen bir MIME için toBlob sessizce PNG döndürebilir.
		if (!blob || blob.type !== mime) throw new ConversionError('encode');

		return { blob, width, height };
	} catch (error) {
		if (error instanceof ConversionError) throw error;
		throw new ConversionError('encode');
	} finally {
		if ('close' in source) source.close();
	}
}
