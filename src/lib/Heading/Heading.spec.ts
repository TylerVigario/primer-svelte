import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, headings, primerMarkup } from '../../testing/HeadingMarkup.js';
import * as entry from '../index.js';
import Heading from './Heading.svelte';
import HeadingWords from './HeadingWords.test.svelte';

describe('Heading, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Heading).toBe(Heading);
	});

	for (const [shape, props] of Object.entries(headings)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(HeadingWords, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	// Primer checks its element in an effect, which the server never runs. The test setup fails a
	// test that writes to the console.
	it('warns of nothing on the server, whatever element it is given', () => {
		const { body } = render(HeadingWords, {
			props: { as: 'i' as 'h2', text: 'Title' }
		});
		expect(body).toContain('<i ');
	});
});
