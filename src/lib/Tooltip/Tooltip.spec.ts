import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withAttributesInOrder } from '../../testing/FormControlMarkup.js';
import { asDrawn, asPorted, primerMarkup, tooltips } from '../../testing/TooltipMarkup.js';
import * as entry from '../index.js';
import { Tooltip } from './index.js';
import TooltipCases from './TooltipCases.test.svelte';
import TooltipPage from './TooltipPage.test.svelte';
import TooltipParts from './TooltipParts.test.svelte';
import TooltipPopup from './TooltipPopup.svelte';
import TooltipRoot from './TooltipRoot.svelte';
import TooltipTrigger from './TooltipTrigger.svelte';

const children = createRawSnippet(() => ({ render: () => 'More' }));

describe('Tooltip, drawn on the server', () => {
	it('is exported from the package entry, with its parts', () => {
		expect(entry.Tooltip).toBe(Tooltip);
		expect(entry.Tooltip.Root).toBe(TooltipRoot);
		expect(entry.Tooltip.Trigger).toBe(TooltipTrigger);
		expect(entry.Tooltip.Popup).toBe(TooltipPopup);
	});

	it('has a case for each of the shapes Primer drew', () => {
		expect(Object.keys(tooltips)).toEqual(Object.keys(primerMarkup));
	});

	it.each(Object.entries(tooltips).filter(([, drawn]) => 'tooltip' in drawn))(
		"draws Primer's markup: %s",
		(shape, drawn) => {
			const { body } = render(TooltipCases, { props: { drawn } });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape]))
			);
		}
	);

	it('names its trigger by its parts once they are on the page, as in Primer', () => {
		const { body } = render(TooltipParts, { props: { root: { defaultOpen: true } } });
		expect(body).toContain('role="tooltip"');
		expect(body).not.toMatch(/<button[^>]*(aria-describedby|data-open)/);
	});

	it('throws for a part outside a Tooltip.Root', () => {
		expect(() => render(Tooltip.Trigger, { props: { children } }).body).toThrow(
			'Tooltip.Trigger must be used within Tooltip.Root.'
		);
		expect(() => render(Tooltip.Popup, { props: { children } }).body).toThrow(
			'Tooltip.Popup must be used within Tooltip.Root.'
		);
	});

	// The browser's tests hydrate these.
	it('draws a tooltip', async () => {
		const { body } = render(TooltipPage, { props: { keybindingHint: 'Mod+K' } });
		await expect(body).toMatchFileSnapshot('../../testing/Tooltip.server.txt');
	});

	it('draws the parts of one', async () => {
		const { body } = render(TooltipParts, { props: { root: { defaultOpen: true } } });
		await expect(body).toMatchFileSnapshot('../../testing/TooltipParts.server.txt');
	});
});
