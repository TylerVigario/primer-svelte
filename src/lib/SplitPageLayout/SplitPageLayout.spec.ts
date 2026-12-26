import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted } from '../../testing/PageLayoutMarkup.js';
import { layouts, primerMarkup } from '../../testing/SplitPageLayoutMarkup.js';
import * as entry from '../index.js';
import { SplitPageLayout } from './index.js';
import SplitPageLayoutCases from './SplitPageLayoutCases.test.svelte';
import SplitPageLayoutContent from './SplitPageLayoutContent.svelte';
import SplitPageLayoutFooter from './SplitPageLayoutFooter.svelte';
import SplitPageLayoutHeader from './SplitPageLayoutHeader.svelte';
import SplitPageLayoutPane from './SplitPageLayoutPane.svelte';
import SplitPageLayoutSidebar from './SplitPageLayoutSidebar.svelte';

describe('SplitPageLayout, drawn on the server', () => {
	it('is exported from the package entry, with its parts', () => {
		expect(entry.SplitPageLayout).toBe(SplitPageLayout);
		expect(SplitPageLayout.Header).toBe(SplitPageLayoutHeader);
		expect(SplitPageLayout.Content).toBe(SplitPageLayoutContent);
		expect(SplitPageLayout.Pane).toBe(SplitPageLayoutPane);
		expect(SplitPageLayout.Sidebar).toBe(SplitPageLayoutSidebar);
		expect(SplitPageLayout.Footer).toBe(SplitPageLayoutFooter);
	});

	it('has a case for each of the shapes Primer drew', () => {
		expect(Object.keys(layouts)).toEqual(Object.keys(primerMarkup));
	});

	it.each(Object.entries(layouts))("draws Primer's markup: %s", (shape, props) => {
		const { body } = render(SplitPageLayoutCases, { props });
		expect(withAttributesInOrder(asDrawn(body))).toBe(
			withAttributesInOrder(asPorted(primerMarkup[shape]))
		);
	});

	// The browser's tests hydrate it.
	it('draws a layout with everything in it', async () => {
		const { body } = render(SplitPageLayoutCases, { props: layouts.everything });
		await expect(body).toMatchFileSnapshot('../../testing/SplitPageLayout.server.txt');
	});
});
