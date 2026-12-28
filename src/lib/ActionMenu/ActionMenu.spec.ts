import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { nested } from '../../testing/ActionMenuMarkup.js';
import ActionMenuCase from './ActionMenuCase.test.svelte';

it('is its button on the server, open or not', async () => {
	const { body } = render(ActionMenuCase, { props: { items: nested, open: true } });
	await expect(body).toMatchFileSnapshot('../../testing/ActionMenu.server.txt');
	expect(body).not.toContain('role="menu"');
});
