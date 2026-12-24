import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { asDrawn, asPorted, primerMarkup, stacks } from '../../testing/AvatarStackMarkup.js';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import * as entry from '../index.js';
import AvatarStack from './AvatarStack.svelte';
import Stacked from './Stacked.test.svelte';

// What the server draws of the avatars' own sizes, which it only reaches after the stack: the
// default, where Primer draws the smallest of them.
const drawnSizes: Record<string, string> = { childSizes: '32px' };

describe('AvatarStack, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.AvatarStack).toBe(AvatarStack);
	});

	for (const [shape, props] of Object.entries(stacks)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(Stacked, { props });
			const markup = asPorted(primerMarkup[shape as keyof typeof primerMarkup]).replace(
				/(--stackSize-\w+:)(\d+px)/g,
				(_, name: string, size: string) => name + (size === drawnSizes[shape] ? '20px' : size)
			);
			expect(withAttributesInOrder(asDrawn(body))).toBe(withAttributesInOrder(markup));
		});
	}

	// The browser's tests hydrate it.
	it('draws a stack whose avatars have sizes of their own', async () => {
		const { body } = render(Stacked, { props: { ...stacks.childSizes, as: 'link' } });
		await expect(body).toMatchFileSnapshot('../../testing/AvatarStack.server.txt');
	});
});
