import { MIME_BY_FORMAT } from './formats';

const ICON_SIZES = [256, 128, 64, 48, 32, 16];

async function encodeIco(source: CanvasImageSource): Promise<Blob> {
	const canvas = document.createElement('canvas');
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('Canvas');

	const directory = new ArrayBuffer(6 + ICON_SIZES.length * 16);
	const view = new DataView(directory);
	view.setUint16(2, 1, true);
	view.setUint16(4, ICON_SIZES.length, true);

	const images: Blob[] = [];
	let offset = directory.byteLength;
	for (const [index, size] of ICON_SIZES.entries()) {
		canvas.width = canvas.height = size;
		ctx.drawImage(source, 0, 0, size, size);
		const png = await canvasPng(canvas);

		// ICO dizininde 256 piksel 0 baytıyla gösterilir.
		const entry = 6 + index * 16;
		view.setUint8(entry, size % 256);
		view.setUint8(entry + 1, size % 256);
		view.setUint16(entry + 4, 1, true);
		view.setUint16(entry + 6, 32, true);
		view.setUint32(entry + 8, png.size, true);
		view.setUint32(entry + 12, offset, true);
		images.push(png);
		offset += png.size;
	}

	return new Blob([directory, ...images], { type: MIME_BY_FORMAT.ico });
}

export async function encodeImage(
	file: File,
	source: CanvasImageSource,
	width: number,
	height: number,
	format: 'gif' | 'ico' | 'pdf'
): Promise<Blob> {
	if (format === 'ico') return encodeIco(source);

	const header = new Uint8Array(await file.slice(0, 21).arrayBuffer());
	const gif = /^GIF8[79]a/.test(String.fromCharCode(...header.subarray(0, 6)));
	if (format === 'gif' && gif) return file.slice(0, file.size, MIME_BY_FORMAT.gif);

	const animatedWebP =
		String.fromCharCode(...header.subarray(8, 16)) === 'WEBPVP8X' && (header[20] & 2) !== 0;
	const raster = gif || animatedWebP ? await decodeFrames(file, gif) : undefined;

	if (format === 'gif') {
		const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
		const encoder = GIFEncoder();
		const writeFrame = (data: Uint8Array | Uint8ClampedArray, delay: number) => {
			const palette = quantize(data, 256, { format: 'rgba4444', oneBitAlpha: true });
			const transparentIndex = palette.findIndex((color) => color[3] === 0);
			encoder.writeFrame(applyPalette(data, palette, 'rgba4444'), width, height, {
				palette,
				transparent: transparentIndex >= 0,
				transparentIndex: Math.max(0, transparentIndex),
				delay,
				repeat: raster?.loopCount ?? -1,
				dispose: 2
			});
		};
		if (raster) {
			const { ChannelOrder } = await import('image-in-browser');
			for (const frame of raster.frames) {
				writeFrame(frame.getBytes({ order: ChannelOrder.rgba }), frame.frameDuration);
			}
		} else {
			writeFrame(drawImage(source, width, height).getImageData(0, 0, width, height).data, 0);
		}
		encoder.finish();
		return new Blob([encoder.bytes()], { type: MIME_BY_FORMAT.gif });
	}

	const { jsPDF } = await import('jspdf');
	const orientation = width > height ? 'landscape' : 'portrait';
	// PDF'in 14.400 punto sınırında çok büyük görsellerin en-boy oranını koru.
	const scale = Math.min(1, 14400 / Math.max(width, height));
	const pageSize: [number, number] = [width * scale, height * scale];
	const pdf = new jsPDF({ orientation, unit: 'pt', format: pageSize, compress: true });

	const ctx = drawImage(source, width, height);
	if (raster) {
		const { ChannelOrder } = await import('image-in-browser');
		for (const [index, frame] of raster.frames.entries()) {
			if (index > 0) pdf.addPage(pageSize, orientation);
			const data = new Uint8ClampedArray(frame.getBytes({ order: ChannelOrder.rgba }));
			ctx.putImageData(new ImageData(data, frame.width, frame.height), 0, 0);
			const png = await canvasPng(ctx.canvas);
			pdf.addImage(new Uint8Array(await png.arrayBuffer()), 'PNG', 0, 0, ...pageSize);
		}
	} else {
		const png = await canvasPng(ctx.canvas);
		pdf.addImage(new Uint8Array(await png.arrayBuffer()), 'PNG', 0, 0, ...pageSize);
	}

	return pdf.output('blob');
}

async function decodeFrames(file: File, gif: boolean) {
	const { decodeGif, decodeWebP } = await import('image-in-browser');
	const data = new Uint8Array(await file.arrayBuffer());
	const image = (gif ? decodeGif : decodeWebP)({ data });
	if (!image) throw new Error('GIF/WebP');
	return image;
}

function drawImage(source: CanvasImageSource, width: number, height: number) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('Canvas');
	ctx.drawImage(source, 0, 0);
	return ctx;
}

async function canvasPng(canvas: HTMLCanvasElement): Promise<Blob> {
	const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
	if (!png) throw new Error('PNG');
	return png;
}
