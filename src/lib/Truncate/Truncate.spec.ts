import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, primerMarkup, truncates } from '../../testing/TruncateMarkup.js';
import * as entry from '../index.js';
import Truncate from './Truncate.svelte';
import TruncateText from './TruncateText.test.svelte';

describe('Truncate, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Truncate).toBe(Truncate);
	});

	for (const [shape, props] of Object.entries(truncates)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(TruncateText, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}
});
