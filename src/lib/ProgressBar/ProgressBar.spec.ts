import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, bars, primerMarkup } from '../../testing/ProgressBarMarkup.js';
import * as entry from '../index.js';
import Bar from './Bar.test.svelte';
import { ProgressBar } from './index.js';

describe('ProgressBar, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.ProgressBar).toBe(ProgressBar);
	});

	for (const [shape, props] of Object.entries(bars)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(Bar, { props });
			const markup = asPorted(primerMarkup[shape as keyof typeof primerMarkup], shape);
			expect(withAttributesInOrder(asDrawn(body))).toBe(withAttributesInOrder(markup));
		});
	}

	it('takes a progress or items, not both', () => {
		expect(() => render(Bar, { props: { progress: 50, items: [{ progress: 50 }] } }).body).toThrow(
			'You should pass `progress` or children, not both.'
		);
	});
});
