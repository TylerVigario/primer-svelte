import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import AskerPage from './AskerPage.test.svelte';
import ConfirmationDialogPage from './ConfirmationDialogPage.test.svelte';

it('is drawn closed on the server, for the browser to open', async () => {
	const { body } = render(ConfirmationDialogPage, { props: { opened: true } });
	await expect(body).toMatchFileSnapshot('../../testing/ConfirmationDialog.server.txt');
	expect(body).toContain('role="alertdialog"');
	expect(body).not.toMatch(/<dialog[^>]* open/);
});

it('is described by its message on the server', () => {
	const { body } = render(ConfirmationDialogPage, { props: { opened: true } });
	const id = /aria-describedby="([^"]+)"/.exec(body)?.[1];
	expect(id).toBeTruthy();
	expect(body).toContain(`<div id="${id}" class="Body`);
});

it('asks nothing on the server', () => {
	const { body } = render(AskerPage, { props: {} });
	expect(body).toContain('Ask');
	expect(body).not.toContain('<dialog');
});
