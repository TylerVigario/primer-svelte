import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import Overlay from './Overlay.svelte';
import OverlayPage from './OverlayPage.test.svelte';

describe('Overlay, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Overlay).toBe(Overlay);
	});

	it('draws nothing, as its Portal', async () => {
		const { body } = render(OverlayPage, { props: { open: true } });
		expect(body).toContain('open overlay');
		expect(body).not.toContain('dialog');
		await expect(body).toMatchFileSnapshot('../../testing/Overlay.server.txt');
	});
});
