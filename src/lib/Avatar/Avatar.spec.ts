import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { asDrawn, asPorted, avatars, primerMarkup } from '../../testing/AvatarMarkup.js';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import * as entry from '../index.js';
import Avatar from './Avatar.svelte';

describe('Avatar, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Avatar).toBe(Avatar);
	});

	for (const [shape, props] of Object.entries(avatars)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(Avatar, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}
});
