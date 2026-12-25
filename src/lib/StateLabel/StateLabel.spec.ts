import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, primerMarkup, stateLabels } from '../../testing/StateLabelMarkup.js';
import * as entry from '../index.js';
import StateLabel from './StateLabel.svelte';
import StateLabelText from './StateLabelText.test.svelte';

describe('StateLabel, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.StateLabel).toBe(StateLabel);
	});

	for (const [shape, props] of Object.entries(stateLabels)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(StateLabelText, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}
});
