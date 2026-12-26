import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, popovers, primerMarkup } from '../../testing/PopoverMarkup.js';
import * as entry from '../index.js';
import PopoverCases from './PopoverCases.test.svelte';
import PopoverContent from './PopoverContent.svelte';
import { Popover } from './index.js';

describe('Popover, drawn on the server', () => {
	it('is exported from the package entry, with its part', () => {
		expect(entry.Popover).toBe(Popover);
		expect(entry.Popover.Content).toBe(PopoverContent);
	});

	for (const [shape, props] of Object.entries(popovers)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(PopoverCases, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}
});
