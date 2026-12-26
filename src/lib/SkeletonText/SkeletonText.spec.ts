import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import {
	asDrawn,
	asPorted,
	skeletonTexts,
	type primerMarkup
} from '../../testing/SkeletonTextMarkup.js';
import * as experimental from '../experimental/index.js';
import * as entry from '../index.js';
import SkeletonText from './SkeletonText.svelte';
import SkeletonTextHolding from './SkeletonTextHolding.test.svelte';

describe('SkeletonText, drawn on the server', () => {
	it("is exported from the package's experimental entry, and not from its main one", () => {
		expect(experimental.SkeletonText).toBe(SkeletonText);
		expect(entry).not.toHaveProperty('SkeletonText');
	});

	for (const [shape, props] of Object.entries(skeletonTexts)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(SkeletonTextHolding, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(shape as keyof typeof primerMarkup))
			);
		});
	}
});
