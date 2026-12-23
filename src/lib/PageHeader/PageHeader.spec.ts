import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, pageHeaders, primerMarkup } from '../../testing/PageHeaderMarkup.js';
import * as entry from '../index.js';
import { PageHeader } from './index.js';
import PageHeaderTree from './PageHeaderTree.test.svelte';

describe('PageHeader, drawn on the server', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('is exported from the package entry, with its parts', () => {
		expect(entry.PageHeader).toBe(PageHeader);
	});

	for (const [shape, node] of Object.entries(pageHeaders)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(PageHeaderTree, { props: { node } });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}
});
