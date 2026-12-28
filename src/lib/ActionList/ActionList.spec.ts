import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { served } from '../../testing/ActionListMarkup.js';
import ActionListCase from './ActionListCase.test.svelte';

it('is drawn on the server', async () => {
	const { body } = render(ActionListCase, { props: served });
	await expect(body).toMatchFileSnapshot('../../testing/ActionList.server.txt');
});
