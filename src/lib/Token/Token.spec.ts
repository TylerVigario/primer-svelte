import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, tokens, type primerMarkup } from '../../testing/TokenMarkup.js';
import * as entry from '../index.js';
import Token from './Token.svelte';
import TokenCases from './TokenCases.test.svelte';

describe('Token, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Token).toBe(Token);
	});

	for (const [shape, props] of Object.entries(tokens)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(TokenCases, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(shape as keyof typeof primerMarkup))
			);
		});
	}
});
