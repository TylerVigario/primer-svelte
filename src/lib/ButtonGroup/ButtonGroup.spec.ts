import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { groups } from '../../testing/ButtonGroupMarkup.js';
import ButtonGroupCases from './ButtonGroupCases.test.svelte';

it('is drawn on the server', async () => {
	const { body } = render(ButtonGroupCases, { props: groups.toolbar });
	await expect(body).toMatchFileSnapshot('../../testing/ButtonGroup.server.txt');
});
