import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { served } from '../../testing/AutocompleteMarkup.js';
import AutocompleteCase from './AutocompleteCase.test.svelte';

describe('Autocomplete on the server', () => {
	it('is drawn, closed', async () => {
		const { body } = render(AutocompleteCase, { props: served });
		await expect(body).toMatchFileSnapshot('../../testing/Autocomplete.server.txt');
	});
});
