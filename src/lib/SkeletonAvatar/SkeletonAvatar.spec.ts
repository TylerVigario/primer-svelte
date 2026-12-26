import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	skeletonAvatars
} from '../../testing/SkeletonAvatarMarkup.js';
import * as experimental from '../experimental/index.js';
import * as entry from '../index.js';
import SkeletonAvatar from './SkeletonAvatar.svelte';
import SkeletonAvatarHolding from './SkeletonAvatarHolding.test.svelte';

describe('SkeletonAvatar, drawn on the server', () => {
	it("is exported from the package's experimental entry, and not from its main one", () => {
		expect(experimental.SkeletonAvatar).toBe(SkeletonAvatar);
		expect(entry).not.toHaveProperty('SkeletonAvatar');
	});

	for (const [shape, props] of Object.entries(skeletonAvatars)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(SkeletonAvatarHolding, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}
});
