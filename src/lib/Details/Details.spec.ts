import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { asDrawn, asPorted, detailses, primerMarkup } from '../../testing/DetailsMarkup.js';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import * as entry from '../index.js';
import DetailsBound from './DetailsBound.test.svelte';
import DetailsCases from './DetailsCases.test.svelte';
import DetailsSummary from './DetailsSummary.svelte';
import { Details } from './index.js';

describe('Details, drawn on the server', () => {
	it('is exported from the package entry, with its part', () => {
		expect(entry.Details).toBe(Details);
		expect(entry.Details.Summary).toBe(DetailsSummary);
	});

	for (const [shape, given] of Object.entries(detailses)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(DetailsCases, { props: { given } });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it.each([
		['closed', undefined],
		['open', true]
	])('draws the markup that the test in the browser hydrates: %s', async (named, start) => {
		const { body } = render(DetailsBound, { props: { start, closeOnOutsideClick: true } });
		await expect(body).toMatchFileSnapshot(`../../testing/DetailsBound.${named}.server.txt`);
	});
});
