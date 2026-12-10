/**
 * Guvenlik basliklari. SvelteKit hook'u (src/hooks.server.ts) bunu okuyor,
 * boylece gelistirme sunucusunda (vite) ayni basliklar gecerli oluyor.
 * Canlida site statik ve basliklari Cloudflare Pages static/_headers
 * dosyasindan veriyor; ikisi ayni tutulmali.
 */

const CSP = [
	"default-src 'self'",
	// SvelteKit hydration verisini ve app.html'deki tema betigini satir ici
	// calistirir; ikisi de kendi kodumuz.
	"script-src 'self' 'unsafe-inline'",
	"style-src 'self' 'unsafe-inline'",
	// blob: donusum ciktilarinin onizlemesi, data: canvas ciktilari icin.
	"img-src 'self' data: blob:",
	"font-src 'self'",
	"connect-src 'self' blob:",
	"object-src 'none'",
	"base-uri 'self'",
	"form-action 'self'",
	"frame-ancestors 'self'"
].join('; ');

/** @type {Record<string, string>} */
export const SECURITY_HEADERS = {
	'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'SAMEORIGIN',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Content-Security-Policy': CSP
};
