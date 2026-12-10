import { describe, expect, it } from 'vitest';
import { isRedirect } from '@sveltejs/kit';
import { handle } from './hooks.server';

function run(path: string) {
	const url = new URL(`https://www.convetta.com${path}`);
	const event = { url, request: new Request(url) };
	// resolve yalnizca "yonlendirme olmadi" demenin isareti.
	return handle({
		event,
		resolve: async () => new Response('ok', { status: 200 })
	} as unknown as Parameters<typeof handle>[0]);
}

/** redirect() bir istisna olarak firlatilir; testte yakalayip inceliyoruz. */
async function redirectOf(path: string) {
	try {
		await run(path);
		return null;
	} catch (error) {
		if (isRedirect(error)) return { status: error.status, location: error.location };
		throw error;
	}
}

describe('handle', () => {
	it('sayfa adreslerine sondaki egik cizgiyi ekler', async () => {
		expect(await redirectOf('/resizer')).toEqual({ status: 301, location: '/resizer/' });
	});

	it('varsayilan dil onekini kaldirir', async () => {
		expect(await redirectOf('/tr/resizer/')).toEqual({ status: 301, location: '/resizer' });
	});

	it('sorgu dizesini korur', async () => {
		expect(await redirectOf('/resizer?a=1')).toEqual({ status: 301, location: '/resizer/?a=1' });
	});
});
