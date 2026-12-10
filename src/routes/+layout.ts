import { localeFromPath } from '$lib/i18n/paths';
import type { LayoutLoad } from './$types';

export const prerender = true;
export const ssr = true;
export const trailingSlash = 'always';

/**
 * Dil, adres onekinden okunuyor ve sunucu ile istemci tarafinda ayni sonucu
 * veriyor; boylece ilk boyamada dogru metinler basiliyor ve hydration uyusmazligi
 * olusmuyor.
 */
export const load: LayoutLoad = ({ url }) => {
	return { locale: localeFromPath(url.pathname) };
};
