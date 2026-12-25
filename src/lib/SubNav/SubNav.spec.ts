import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, primerMarkup, subNavs } from '../../testing/SubNavMarkup.js';
import * as entry from '../index.js';
import SubNavCases from './SubNavCases.test.svelte';
import SubNavLink from './SubNavLink.svelte';
import SubNavLinks from './SubNavLinks.svelte';
import { SubNav } from './index.js';

describe('SubNav, drawn on the server', () => {
	it('is exported from the package entry, with its parts', () => {
		expect(entry.SubNav).toBe(SubNav);
		expect(entry.SubNav.Link).toBe(SubNavLink);
		expect(entry.SubNav.Links).toBe(SubNavLinks);
	});

	for (const [shape, props] of Object.entries(subNavs)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(SubNavCases, { props });
			expect(withAttributesInOrder(asDrawn(body).replace(/>\s+</g, '><'))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}
});
