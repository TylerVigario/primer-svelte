import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, paginations, primerMarkup } from '../../testing/PaginationMarkup.js';
import * as entry from '../index.js';
import Paged from './Paged.test.svelte';
import Pagination from './Pagination.svelte';

describe('Pagination, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Pagination).toBe(Pagination);
	});

	for (const [shape, props] of Object.entries(paginations)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(Paged, { props });
			const markup = asPorted(primerMarkup[shape as keyof typeof primerMarkup]);
			expect(withAttributesInOrder(asDrawn(body))).toBe(withAttributesInOrder(markup));
		});
	}
});
