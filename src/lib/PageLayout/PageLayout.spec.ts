import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, layouts, primerMarkup } from '../../testing/PageLayoutMarkup.js';
import * as entry from '../index.js';
import { PageLayout } from './index.js';
import PageLayoutCases from './PageLayoutCases.test.svelte';
import PageLayoutContent from './PageLayoutContent.svelte';
import PageLayoutFooter from './PageLayoutFooter.svelte';
import PageLayoutHeader from './PageLayoutHeader.svelte';
import PageLayoutPane from './PageLayoutPane.svelte';
import PageLayoutSidebar from './PageLayoutSidebar.svelte';

describe('PageLayout, drawn on the server', () => {
	it('is exported from the package entry, with its parts', () => {
		expect(entry.PageLayout).toBe(PageLayout);
		expect(PageLayout.Header).toBe(PageLayoutHeader);
		expect(PageLayout.Content).toBe(PageLayoutContent);
		expect(PageLayout.Pane).toBe(PageLayoutPane);
		expect(PageLayout.Sidebar).toBe(PageLayoutSidebar);
		expect(PageLayout.Footer).toBe(PageLayoutFooter);
	});

	it('has a case for each of the shapes Primer drew', () => {
		expect(Object.keys(layouts)).toEqual(Object.keys(primerMarkup));
	});

	it.each(Object.entries(layouts))("draws Primer's markup: %s", (shape, props) => {
		const { body } = render(PageLayoutCases, { props });
		expect(withAttributesInOrder(asDrawn(body))).toBe(
			withAttributesInOrder(asPorted(primerMarkup[shape]))
		);
	});

	// The browser's tests hydrate it.
	it('draws a layout with everything in it', async () => {
		const { body } = render(PageLayoutCases, { props: layouts.everything });
		await expect(body).toMatchFileSnapshot('../../testing/PageLayout.server.txt');
	});

	it('draws a layout with a pane that can be resized', async () => {
		const { body } = render(PageLayoutCases, { props: layouts.resizable });
		await expect(body).toMatchFileSnapshot('../../testing/PageLayoutResizable.server.txt');
	});

	it('has no style attribute of its own, which a Content Security Policy may refuse', () => {
		const { body } = render(PageLayoutCases, { props: layouts.large });
		expect(body).toContain('data-padding="normal"');
		expect(body).not.toContain('style=');
		expect(render(PageLayoutCases, { props: layouts.bothResizable }).body).not.toContain('style=');
	});
});
