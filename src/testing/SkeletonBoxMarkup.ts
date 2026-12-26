// Test helpers, outside the package: what Primer draws for a SkeletonBox, and how to compare it with
// what the port draws.
import type { SkeletonBoxProps } from '../lib/Skeleton/types.js';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `skeletonBoxes`. It logged nothing.
export const primerMarkup = {
	plain:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" data-component="SkeletonBox"></div>',
	numbers:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" style="height:100px;width:200px" data-component="SkeletonBox"></div>',
	zero: '<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" style="height:0;width:0" data-component="SkeletonBox"></div>',
	strings:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" style="height:4rem;width:50%" data-component="SkeletonBox"></div>',
	widthOnly:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" style="width:300px" data-component="SkeletonBox"></div>',
	heightOnly:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" style="height:4rem" data-component="SkeletonBox"></div>',
	styled:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" style="height:24px;width:200px;color:red" data-component="SkeletonBox"></div>',
	styleOnly:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" style="margin-top:4px" data-component="SkeletonBox"></div>',
	emptyStrings:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" data-component="SkeletonBox"></div>',
	custom:
		'<div class="mine prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" id="box" title="Loading" aria-hidden="true" data-component="Mine"></div>',
	children:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" style="width:120px" data-component="SkeletonBox"><b>inside</b></div>',
	noDelay:
		'<div class="prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl" data-component="SkeletonBox"></div>',
	short: '',
	long: '',
	milliseconds: ''
};

// Each case: the SkeletonBox's props, and `text`, which it holds in a b.
export const skeletonBoxes: Record<
	keyof typeof primerMarkup,
	SkeletonBoxProps & { text?: string }
> = {
	plain: {},
	numbers: { height: 100, width: 200 },
	zero: { height: 0, width: 0 },
	strings: { height: '4rem', width: '50%' },
	widthOnly: { width: '300px' },
	heightOnly: { height: '4rem' },
	styled: { height: 32, width: 200, style: 'height: 24px; color: red' },
	styleOnly: { style: 'margin-top: 4px' },
	emptyStrings: { height: '', width: '' },
	custom: {
		class: 'mine',
		id: 'box',
		title: 'Loading',
		'data-component': 'Mine',
		'aria-hidden': true
	},
	children: { width: 120, text: 'inside' },
	noDelay: { delay: 0 },
	short: { delay: 'short' },
	long: { delay: 'long' },
	milliseconds: { delay: 50 }
};

// The markup with each style attribute's declarations in order of name, as a browser that reads them
// has them: the last of each name, and a length of 0 in pixels.
export function withStylesInOrder(markup: string) {
	return markup.replace(/ style="([^"]*)"/g, (_, style: string) => {
		const declarations = new Map(
			style
				.split(';')
				.filter((declaration) => declaration.trim())
				.map((declaration) => {
					const [name, value] = declaration.split(':').map((part) => part.trim());
					return [name, value === '0' ? '0px' : value];
				})
		);
		const sorted = [...declarations].sort(([a], [b]) => a.localeCompare(b));
		return ` style="${sorted.map((declaration) => declaration.join(':')).join(';')}"`;
	});
}

// Primer's markup with its CSS modules' hashed class names as this port names them.
export function asPorted(markup: string) {
	return withStylesInOrder(
		markup.replace('prc-Skeleton-SkeletonBox-e93nW prc-Skeleton-skeleton-Hkezl', 'SkeletonBox')
	);
}

// The port's markup without Svelte's comments and scoping class.
export function asDrawn(markup: string) {
	return withStylesInOrder(withoutComments(markup).replace(/ svelte-[a-z0-9]+(?=")/g, ''));
}
