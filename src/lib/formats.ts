export const TARGET_FORMATS = ['jpeg', 'png', 'webp', 'gif', 'ico', 'pdf'] as const;
export type TargetFormat = (typeof TARGET_FORMATS)[number];

export const MIME_BY_FORMAT: Record<TargetFormat, string> = {
	jpeg: 'image/jpeg',
	png: 'image/png',
	webp: 'image/webp',
	gif: 'image/gif',
	ico: 'image/x-icon',
	pdf: 'application/pdf'
};

export const EXTENSION_BY_FORMAT: Record<TargetFormat, string> = {
	jpeg: 'jpg',
	png: 'png',
	webp: 'webp',
	gif: 'gif',
	ico: 'ico',
	pdf: 'pdf'
};

/** Kalite ayari yalnizca kayipli canvas kodlayicilarinda anlamli. */
export function supportsQuality(format: TargetFormat): boolean {
	return format === 'jpeg' || format === 'webp';
}

/** JPEG'in alfa kanali yok: saydam alanlar once beyazla doldurulur. */
export function needsOpaqueBackground(format: TargetFormat): boolean {
	return format === 'jpeg';
}

export const ACCEPTED_INPUT_TYPES = [
	'image/jpeg',
	'image/png',
	'image/webp',
	'image/gif',
	'image/bmp',
	'image/avif'
];

export const MAX_FILE_BYTES = 20 * 1024 * 1024;
