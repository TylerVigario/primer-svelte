import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { asDrawn, asPorted, branchNames, primerMarkup } from '../../testing/BranchNameMarkup.js';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import * as entry from '../index.js';
import BranchName from './BranchName.svelte';
import BranchNameWords from './BranchNameWords.test.svelte';

describe('BranchName, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.BranchName).toBe(BranchName);
	});

	for (const [shape, props] of Object.entries(branchNames)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(BranchNameWords, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}
});
