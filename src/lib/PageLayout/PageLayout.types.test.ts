// Tests of the types of the port's PageLayout, which Primer has none of, as calls of it and its
// parts, which svelte-check checks the way it checks one drawn in markup.
import type { ComponentInternals } from 'svelte';
import { PageLayout } from './index.js';

declare const internal: ComponentInternals;
declare const div: HTMLDivElement;
declare const main: HTMLElement;

const { Header, Content, Pane, Sidebar, Footer } = PageLayout;

export function shouldAcceptCallsWithNoProps() {
	return [PageLayout, Header, Content, Pane, Sidebar, Footer].map((part) => part(internal, {}));
}

export function shouldAcceptAFilledDividerOnNarrowViewportsOnly() {
	return [
		Header(internal, { divider: { narrow: 'filled', regular: 'line' } }),
		Header(internal, { divider: 'line', dividerWhenNarrow: 'filled' }),
		Pane(internal, { divider: { narrow: 'filled', wide: 'none' } }),
		// @ts-expect-error filled is for narrow viewports
		Header(internal, { divider: 'filled' }),
		// @ts-expect-error filled is for narrow viewports
		Pane(internal, { divider: { regular: 'filled' } }),
		// @ts-expect-error a sidebar's divider isn't responsive
		Sidebar(internal, { divider: { regular: 'line' } })
	];
}

export function shouldAcceptPixelsAsACustomWidth() {
	return [
		Pane(internal, { width: { min: '200px', default: '300px', max: '400px' } }),
		// @ts-expect-error a custom width is in pixels
		Pane(internal, { width: { min: '200px', default: '30%', max: '400px' } }),
		// @ts-expect-error a width is a name or a custom width
		Sidebar(internal, { width: 300 })
	];
}

export function shouldAcceptAWidthTheAppHolds() {
	return [Pane, Sidebar].map((part) => [
		part(internal, { resizable: true, currentWidth: 400, onResizeEnd: (width: number) => width }),
		// Primer's asks for an `onResizeEnd` with it, which an app that binds it has no use for.
		part(internal, { resizable: true, currentWidth: 400 }),
		part(internal, {
			resizable: true,
			currentWidth: undefined,
			minWidth: 200,
			widthStorageKey: 'x'
		}),
		// @ts-expect-error it is in pixels, as a number
		part(internal, { resizable: true, currentWidth: '400px' })
	]);
}

export function shouldAcceptOnlyAnElementsName() {
	return [
		Content(internal, { as: 'div' }),
		// @ts-expect-error there is no such element
		Content(internal, { as: 'something' })
	];
}

export function shouldCheckTheRefOfAPaneAndASidebar() {
	return [
		Pane(internal, { ref: div }),
		Sidebar(internal, { ref: div }),
		// @ts-expect-error it draws a div
		Pane(internal, { ref: main }),
		// @ts-expect-error Primer's takes no ref
		Content(internal, { ref: main })
	];
}
