// Test helpers, outside the package: what Primer draws for an Overlay, and how to compare it with what
// the port draws.
import type { SvelteHTMLElements } from 'svelte/elements';
import type { OverlayHeight, OverlayProps, OverlayWidth } from '../lib/Overlay/types.js';
import { withAttributesInOrder } from './FormControlMarkup.js';
import markup from './OverlayMarkup.json';
import { withoutComments } from './RadioGroupMarkup.js';

/** An Overlay's props, but what every one of them needs. */
export type OverlayCase = Partial<OverlayProps<keyof SvelteHTMLElements>>;

/** The markup Primer React 38.50.0 has drawn in Chromium for each case in `overlays`, around "Hello". */
export const primerMarkup: Record<string, string> = markup;

const widths: OverlayWidth[] = ['small', 'medium', 'large', 'xlarge', 'xxlarge', 'auto'];
const heights: OverlayHeight[] = [
	'xsmall',
	'small',
	'medium',
	'large',
	'xlarge',
	'auto',
	'fit-content'
];

const each = <Name extends string>(
	prop: string,
	values: readonly Name[],
	props: OverlayCase = {}
): Record<string, OverlayCase> =>
	Object.fromEntries(values.map((value) => [`${prop}-${value}`, { ...props, [prop]: value }]));

export const overlays: Record<string, OverlayCase> = {
	plain: {},
	...each('width', widths),
	...each('maxWidth', widths.slice(0, -1)),
	...each('height', heights),
	...each(
		'maxHeight',
		heights.filter((height) => height !== 'auto')
	),
	...each('visibility', ['visible', 'hidden']),
	...each('overflow', ['auto', 'hidden', 'scroll', 'visible']),
	...each('position', ['absolute', 'fixed', 'relative', 'static', 'sticky']),
	places: { top: 10, left: 20 },
	otherPlaces: { right: 30, bottom: 40 },
	lengths: { top: '1rem', left: '10%', right: 'auto', bottom: '0' },
	fullscreen: { responsiveVariant: 'fullscreen', top: 10, left: 20, width: 'small' },
	fullscreenCapped: {
		responsiveVariant: 'fullscreen',
		maxWidth: 'small',
		maxHeight: 'small',
		height: 'xsmall'
	},
	attributes: {
		role: 'dialog',
		'aria-label': 'Mine',
		'aria-modal': 'true',
		id: 'mine',
		class: 'mine',
		style: 'color: red;',
		tabindex: -1
	},
	as: { as: 'section' }
};

const sides = ['--top', '--right', '--bottom', '--left'];

/** Markup with each style attribute's declarations in order, for the sides an overlay isn't given too. */
function withStylesInOrder(html: string) {
	return html.replace(/ style="([^"]*)"/g, (_, style: string) => {
		const declared = new Map(
			[...sides.map((side) => `${side}: auto`), ...style.split(';')]
				.map((declaration) => declaration.split(':').map((part) => part.trim()))
				.filter(([name]) => name)
				.map(([name, value]) => [name, value] as const)
		);
		return ` style="${[...declared].map(([name, value]) => `${name}: ${value}`).join('; ')}"`;
	});
}

/** Primer's markup with its CSS module's hashed class name, and without the attribute that does nothing. */
export function asPorted(html: string) {
	return withAttributesInOrder(
		withStylesInOrder(
			html
				.replace(/prc-Overlay-Overlay-[\w-]{5}(?=[ "])/g, 'Overlay')
				.replace(/(?<=<div[^>]*) overflow="\w+"/g, '')
		)
	);
}

/** The port's markup without Svelte's comments and scoping class. */
export function asDrawn(html: string) {
	return withAttributesInOrder(
		withStylesInOrder(withoutComments(html).replace(/ svelte-[a-z0-9]+(?=")/g, ''))
	);
}
