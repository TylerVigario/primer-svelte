import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { served } from '../../testing/UnderlineNavMarkup.js';
import UnderlineNavCase from './UnderlineNavCase.test.svelte';

describe('UnderlineNav on the server', () => {
	it('is drawn', async () => {
		const { body } = render(UnderlineNavCase, { props: served });
		await expect(body).toMatchFileSnapshot('../../testing/UnderlineNav.server.txt');
	});
});
