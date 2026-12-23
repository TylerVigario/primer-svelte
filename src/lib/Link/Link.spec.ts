import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, links, primerMarkup } from '../../testing/LinkMarkup.js';
import * as entry from '../index.js';
import Link from './Link.svelte';
import LinkWords from './LinkWords.test.svelte';

describe('Link, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Link).toBe(Link);
	});

	for (const [shape, props] of Object.entries(links)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(LinkWords, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	// Primer checks its element in an effect, which the server never runs. The test setup fails a
	// test that writes to the console.
	it('logs nothing on the server, whatever element it is given', () => {
		const { body } = render(LinkWords, { props: { as: 'span', text: 'Home' } });
		expect(body).toContain('<span ');
	});
});
