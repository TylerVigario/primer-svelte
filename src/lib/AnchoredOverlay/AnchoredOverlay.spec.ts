import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import AnchoredOverlay from './AnchoredOverlay.svelte';
import AnchoredOverlayPage from './AnchoredOverlayPage.test.svelte';

describe('AnchoredOverlay, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.AnchoredOverlay).toBe(AnchoredOverlay);
	});

	it('draws its anchor, and nothing of the overlay, as its Portal', async () => {
		const { body } = render(AnchoredOverlayPage, { props: { open: true } });
		expect(body).toContain('aria-expanded="true"');
		expect(body).not.toContain('dialog');
		await expect(body).toMatchFileSnapshot('../../testing/AnchoredOverlay.server.txt');
	});
});
