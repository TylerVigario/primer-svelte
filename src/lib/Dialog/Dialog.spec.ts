import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import DialogPage from './DialogPage.test.svelte';

it('is drawn closed on the server, for the browser to open', async () => {
	const { body } = render(DialogPage, { props: { opened: true, holds: ['field'] } });
	await expect(body).toMatchFileSnapshot('../../testing/Dialog.server.txt');
	expect(body).toContain('<dialog');
	expect(body).not.toMatch(/<dialog[^>]* open/);
});

it('is named by its title on the server', () => {
	const { body } = render(DialogPage, { props: { opened: true } });
	const id = /aria-labelledby="([^"]+)"/.exec(body)?.[1];
	expect(id).toBeTruthy();
	expect(body).toContain(`<h1 id="${id}"`);
});
