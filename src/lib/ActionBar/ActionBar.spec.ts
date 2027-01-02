import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { served } from '../../testing/ActionBarMarkup.js';
import ActionBarCase from './ActionBarCase.test.svelte';

describe('ActionBar on the server', () => {
	it('is drawn', async () => {
		const { body } = render(ActionBarCase, { props: served });
		await expect(body).toMatchFileSnapshot('../../testing/ActionBar.server.txt');
	});
});
