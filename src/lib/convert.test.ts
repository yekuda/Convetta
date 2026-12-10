import { describe, expect, it, vi } from 'vitest';
import { convertImage, validateFile } from './convert';
import {
	EXTENSION_BY_FORMAT,
	MAX_FILE_BYTES,
	MIME_BY_FORMAT,
	needsOpaqueBackground,
	supportsQuality,
	TARGET_FORMATS
} from './formats';

function fakeFile(name: string, type: string, size: number): File {
	const file = new File([new Uint8Array(1)], name, { type });
	// File.size salt okunur; testte boyut kontrolunu zorlamak icin geciciyoruz.
	Object.defineProperty(file, 'size', { value: size });
	return file;
}

describe('validateFile', () => {
	it('gorselleri kabul eder', () => {
		expect(validateFile(fakeFile('a.png', 'image/png', 1024))).toBeNull();
	});

	it('gorsel olmayan dosyalari reddeder', () => {
		expect(validateFile(fakeFile('a.txt', 'text/plain', 1024))).toBe('notImage');
	});

	it('tipi bilinmeyen dosyalari cozumleme asamasina birakir', () => {
		expect(validateFile(fakeFile('a.heic', '', 1024))).toBeNull();
	});

	it('boyut sinirini asanlari reddeder', () => {
		expect(validateFile(fakeFile('a.png', 'image/png', MAX_FILE_BYTES + 1))).toBe('tooLarge');
	});
});

describe('format tablosu', () => {
	it('her hedef formatin MIME ve uzanti karsiligi vardir', () => {
		for (const format of TARGET_FORMATS) {
			expect(MIME_BY_FORMAT[format]).toMatch(/^(image|application)\//);
			expect(EXTENSION_BY_FORMAT[format]).toBeTruthy();
		}
	});

	it('kalite yalnizca kayipli formatlarda anlamli', () => {
		expect(supportsQuality('jpeg')).toBe(true);
		expect(supportsQuality('webp')).toBe(true);
		expect(supportsQuality('png')).toBe(false);
	});

	it('yalnizca JPEG opak arka plan ister', () => {
		expect(needsOpaqueBackground('jpeg')).toBe(true);
		expect(needsOpaqueBackground('png')).toBe(false);
		expect(needsOpaqueBackground('webp')).toBe(false);
	});
});

describe('tarayıcıda dönüşüm', () => {
	it('GIF girdisini yüklemeden özgün baytlarıyla döndürür', async () => {
		const bytes = Uint8Array.from(
			atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'),
			(char) => char.charCodeAt(0)
		);
		const file = new File([bytes], 'görsel.gif', { type: 'image/gif' });
		const bitmap = { width: 1, height: 1, close: vi.fn() };
		const fetch = vi.fn();
		vi.stubGlobal('createImageBitmap', async () => bitmap);
		vi.stubGlobal('fetch', fetch);

		try {
			const { blob } = await convertImage(file, 'gif');
			expect(blob.type).toBe('image/gif');
			expect(new Uint8Array(await blob.arrayBuffer())).toEqual(bytes);
			expect(fetch).not.toHaveBeenCalled();
			expect(bitmap.close).toHaveBeenCalledOnce();
		} finally {
			vi.unstubAllGlobals();
		}
	});

	it('PNG’den GIF üretirken saydam pikselleri korur', async () => {
		const file = new File([new Uint8Array([137, 80, 78, 71])], 'görsel.png', { type: 'image/png' });
		const bitmap = { width: 2, height: 1, close: vi.fn() };
		const data = new Uint8ClampedArray([0, 0, 0, 0, 255, 0, 255, 255]);
		vi.stubGlobal('createImageBitmap', async () => bitmap);
		const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
			drawImage: vi.fn(),
			getImageData: () => ({ data })
		} as unknown as CanvasRenderingContext2D);

		try {
			const { blob } = await convertImage(file, 'gif');
			const { decodeGif } = await import('image-in-browser');
			const { width, height } = bitmap;
			const image = decodeGif({ data: new Uint8Array(await blob.arrayBuffer()) });
			expect([image?.width, image?.height]).toEqual([width, height]);
			expect(image?.getPixel(0, 0).a).toBe(0);
			expect(image?.getPixel(1, 0).a).toBe(255);
		} finally {
			context.mockRestore();
			vi.unstubAllGlobals();
		}
	});
});
