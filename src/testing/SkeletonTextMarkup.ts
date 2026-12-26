// Test helpers, outside the package: what Primer draws for a SkeletonText, and how to compare it with
// what the port draws.
import type { SkeletonTextProps } from '../lib/SkeletonText/types.js';
import { withoutComments } from './RadioGroupMarkup.js';
import { withStylesInOrder } from './SkeletonBoxMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `skeletonTexts`. It logged nothing.
export const primerMarkup = {
	plain:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	display:
		'<div data-text-skeleton-size="display" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	titleLarge:
		'<div data-text-skeleton-size="titleLarge" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	titleMedium:
		'<div data-text-skeleton-size="titleMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	titleSmall:
		'<div data-text-skeleton-size="titleSmall" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	bodyLarge:
		'<div data-text-skeleton-size="bodyLarge" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	bodyMedium:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	bodySmall:
		'<div data-text-skeleton-size="bodySmall" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	subtitle:
		'<div data-text-skeleton-size="subtitle" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	maxWidth:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%;max-width:200px" data-component="SkeletonText"></div>',
	maxWidthString:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%;max-width:50%" data-component="SkeletonText"></div>',
	sized:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="height:32px;width:200px" data-component="SkeletonText"></div>',
	widthOnly:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:10ch" data-component="SkeletonText"></div>',
	widthEmpty:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonText"></div>',
	styled:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="height:24px;width:50px;max-width:100px;color:red" data-component="SkeletonText"></div>',
	styleMaxWidth:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	custom:
		'<div data-text-skeleton-size="mine" class="mine prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" id="line" title="Loading" data-component="SkeletonText"></div>',
	zeroLines:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	oneLine:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"></div>',
	three:
		'<div data-component="multilineContainer" class="prc-SkeletonText-SkeletonTextWrapper-gfaKQ"><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div></div>',
	threeDisplay:
		'<div data-component="multilineContainer" class="prc-SkeletonText-SkeletonTextWrapper-gfaKQ"><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="display" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="display" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="display" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div></div>',
	threeSized:
		'<div data-component="multilineContainer" class="prc-SkeletonText-SkeletonTextWrapper-gfaKQ" style="max-width:300px"><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="height:10px;width:200px"></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="height:10px;width:200px"></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="height:10px;width:200px"></div></div>',
	twoStyled:
		'<div data-component="multilineContainer" class="prc-SkeletonText-SkeletonTextWrapper-gfaKQ" style="max-width:100px;color:red"><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div></div>',
	twoStyleMaxWidth:
		'<div data-component="multilineContainer" class="prc-SkeletonText-SkeletonTextWrapper-gfaKQ"><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div></div>',
	twoCustom:
		'<div data-component="multilineContainer" class="prc-SkeletonText-SkeletonTextWrapper-gfaKQ"><div data-component="Mine" data-in-multiline="mine" data-text-skeleton-size="bodyMedium" class="mine prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" title="Loading"></div><div data-component="Mine" data-in-multiline="mine" data-text-skeleton-size="bodyMedium" class="mine prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" title="Loading"></div></div>',
	children:
		'<div data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl" style="width:100%" data-component="SkeletonText"><b>inside</b></div>',
	twoChildren:
		'<div data-component="multilineContainer" class="prc-SkeletonText-SkeletonTextWrapper-gfaKQ"><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"><b>inside</b></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"><b>inside</b></div></div>',
	fraction:
		'<div data-component="multilineContainer" class="prc-SkeletonText-SkeletonTextWrapper-gfaKQ"><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div><div data-component="SkeletonText" data-in-multiline="true" data-text-skeleton-size="bodyMedium" class="prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl"></div></div>'
};

// Each case: the SkeletonText's props, and `text`, which each line holds in a b.
export const skeletonTexts: Record<
	keyof typeof primerMarkup,
	Omit<SkeletonTextProps, 'ref'> & { text?: string }
> = {
	plain: {},
	display: { size: 'display' },
	titleLarge: { size: 'titleLarge' },
	titleMedium: { size: 'titleMedium' },
	titleSmall: { size: 'titleSmall' },
	bodyLarge: { size: 'bodyLarge' },
	bodyMedium: { size: 'bodyMedium' },
	bodySmall: { size: 'bodySmall' },
	subtitle: { size: 'subtitle' },
	maxWidth: { maxWidth: 200 },
	maxWidthString: { maxWidth: '50%' },
	sized: { height: 32, width: 200 },
	widthOnly: { width: '10ch' },
	widthEmpty: { width: '' },
	styled: {
		height: 32,
		width: 200,
		maxWidth: 100,
		style: 'height: 24px; width: 50px; max-width: 40px; color: red'
	},
	styleMaxWidth: { style: 'max-width: 200px' },
	custom: {
		class: 'mine',
		id: 'line',
		title: 'Loading',
		'data-component': 'Mine',
		'data-text-skeleton-size': 'mine'
	},
	zeroLines: { lines: 0 },
	oneLine: { lines: 1 },
	three: { lines: 3 },
	threeDisplay: { lines: 3, size: 'display' },
	threeSized: { lines: 3, height: 10, width: 200, maxWidth: 300 },
	twoStyled: { lines: 2, maxWidth: 100, style: 'max-width: 40px; color: red' },
	twoStyleMaxWidth: { lines: 2, style: 'max-width: 200px' },
	twoCustom: {
		lines: 2,
		class: 'mine',
		title: 'Loading',
		'data-component': 'Mine',
		'data-in-multiline': 'mine'
	},
	children: { text: 'inside' },
	twoChildren: { lines: 2, text: 'inside' },
	fraction: { lines: 2.5 }
};

// The class Primer's CSS modules give what holds several lines.
const wrapper = 'prc-SkeletonText-SkeletonTextWrapper-gfaKQ';

// The markup of one that has a max-width in its style and no maxWidth, with the max-width, which
// Primer drops.
function withMaxWidth(markup: string, shape: string) {
	if (shape === 'styleMaxWidth') return markup.replace('width:100%', 'width:100%;max-width:200px');
	if (shape === 'twoStyleMaxWidth')
		return markup.replace(`${wrapper}"`, `${wrapper}" style="max-width:200px"`);
	return markup;
}

// Primer's markup with its CSS modules' hashed class names as this port names them, and where the
// port departs from it.
export function asPorted(shape: keyof typeof primerMarkup) {
	return withStylesInOrder(
		withMaxWidth(primerMarkup[shape], shape)
			.replaceAll('prc-SkeletonText-SkeletonText--DvUT prc-Skeleton-skeleton-Hkezl', 'SkeletonText')
			.replace(wrapper, 'SkeletonTextWrapper')
	);
}

// The port's markup without Svelte's comments and scoping class.
export function asDrawn(markup: string) {
	return withStylesInOrder(withoutComments(markup).replace(/ svelte-[a-z0-9]+(?=")/g, ''));
}
