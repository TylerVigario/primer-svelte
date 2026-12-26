// Tests of the types of the port's SplitPageLayout, which Primer has none of, as calls of it and its
// parts, which svelte-check checks the way it checks one drawn in markup.
import type { ComponentInternals } from 'svelte';
import { SplitPageLayout } from './index.js';

declare const internal: ComponentInternals;
declare const div: HTMLDivElement;

const { Header, Content, Pane, Sidebar, Footer } = SplitPageLayout;

export function shouldAcceptCallsWithNoProps() {
	return [SplitPageLayout, Header, Content, Pane, Sidebar, Footer].map((part) =>
		part(internal, {})
	);
}

export function shouldAcceptWhatPageLayoutsPartsDo() {
	return [
		Header(internal, { divider: { narrow: 'filled' }, padding: 'none', hidden: true }),
		Content(internal, { as: 'div', width: 'full' }),
		Pane(internal, {
			resizable: true,
			currentWidth: 300,
			ref: div,
			sticky: false,
			offsetHeader: 64
		}),
		Sidebar(internal, { resizable: true, currentWidth: 300, ref: div, divider: 'none' }),
		// @ts-expect-error a sidebar's divider isn't responsive
		Sidebar(internal, { divider: { regular: 'line' } }),
		// @ts-expect-error filled is for narrow viewports
		Footer(internal, { divider: 'filled' }),
		// @ts-expect-error Primer's takes only a class, as its width and spacing are what makes it split
		SplitPageLayout(internal, { containerWidth: 'large' })
	];
}
