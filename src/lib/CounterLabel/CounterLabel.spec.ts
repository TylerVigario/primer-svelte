import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import {
	asDrawn,
	asPorted,
	counterLabels,
	primerMarkup
} from '../../testing/CounterLabelMarkup.js';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import * as entry from '../index.js';
import CounterLabel from './CounterLabel.svelte';
import CounterLabelText from './CounterLabelText.test.svelte';

describe('CounterLabel, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.CounterLabel).toBe(CounterLabel);
	});

	for (const [shape, props] of Object.entries(counterLabels)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(CounterLabelText, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}
});
