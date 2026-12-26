import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, primerMarkup, skeletonBoxes } from '../../testing/SkeletonBoxMarkup.js';
import * as entry from '../index.js';
import SkeletonBox from './SkeletonBox.svelte';
import SkeletonBoxes from './SkeletonBoxes.test.svelte';
import SkeletonBoxText from './SkeletonBoxText.test.svelte';

describe('SkeletonBox, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.SkeletonBox).toBe(SkeletonBox);
	});

	for (const [shape, props] of Object.entries(skeletonBoxes)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(SkeletonBoxText, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	// What SkeletonBox.svelte.spec.ts hydrates.
	it('leaves one with a delay to the browser', async () => {
		const { body } = render(SkeletonBoxes);
		expect(body).toContain('id="now"');
		expect(body).not.toContain('id="later"');
		await expect(body).toMatchFileSnapshot('../../testing/SkeletonBoxes.server.txt');
	});
});
