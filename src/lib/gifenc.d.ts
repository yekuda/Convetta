declare module 'gifenc' {
	type Pixels = Uint8Array | Uint8ClampedArray;
	type Palette = number[][];

	export function quantize(
		pixels: Pixels,
		maxColors: number,
		options: { format: 'rgba4444'; oneBitAlpha: boolean }
	): Palette;

	export function applyPalette(pixels: Pixels, palette: Palette, format: 'rgba4444'): Uint8Array;

	export function GIFEncoder(): {
		writeFrame(
			pixels: Uint8Array,
			width: number,
			height: number,
			options: {
				palette: Palette;
				transparent: boolean;
				transparentIndex: number;
				delay: number;
				repeat: number;
				dispose: number;
			}
		): void;
		finish(): void;
		bytes(): Uint8Array<ArrayBuffer>;
	};
}
