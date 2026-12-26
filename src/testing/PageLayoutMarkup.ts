// Test helpers, outside the package: what Primer draws for a PageLayout, and how to compare it with
// what the port draws.
import type {
	PageLayoutContentProps,
	PageLayoutFooterProps,
	PageLayoutHeaderProps,
	PageLayoutPaneProps,
	PageLayoutProps,
	PageLayoutSidebarProps
} from '../lib/PageLayout/types.js';
import markup from './PageLayoutMarkup.json';
import { withoutComments } from './RadioGroupMarkup.js';
import { withStylesInOrder } from './SkeletonBoxMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

/**
 * The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each case
 * in `layouts`. It logged nothing.
 */
export const primerMarkup: Record<string, string> = markup;

export type PageLayoutCase = {
	layout?: PageLayoutProps;
	header?: PageLayoutHeaderProps;
	content?: PageLayoutContentProps;
	pane?: PageLayoutPaneProps;
	sidebar?: PageLayoutSidebarProps;
	footer?: PageLayoutFooterProps;
};

// The props all its parts take.
type Shared = Pick<
	PageLayoutPaneProps,
	'class' | 'style' | 'data-component' | 'hidden' | 'padding'
>;

const all = (value: Shared & { divider?: 'line' }): PageLayoutCase => ({
	header: value,
	content: value,
	pane: value,
	sidebar: value,
	footer: value
});
const told = { onResizeEnd() {} };
const customWidth = { min: '200px', default: '300px', max: '400px' } as const;
const four: PageLayoutCase = { header: {}, content: {}, pane: {}, footer: {} };

export const layouts: Record<string, PageLayoutCase> = {
	empty: {},
	default: four,
	everything: all({}),
	condensed: {
		layout: { padding: 'condensed', rowGap: 'condensed', columnGap: 'condensed' },
		...four
	},
	noSpace: { layout: { padding: 'none', rowGap: 'none', columnGap: 'none' }, ...all({}) },
	mixedSpace: {
		layout: { padding: 'none', rowGap: 'condensed', columnGap: 'normal' },
		...all({ divider: 'line' }),
		content: {}
	},
	mixedSpaceToo: {
		layout: { padding: 'condensed', rowGap: 'normal', columnGap: 'none' },
		header: { divider: 'line' },
		content: {},
		pane: { divider: 'line', position: 'start' },
		sidebar: { divider: 'line', position: 'end' },
		footer: { divider: 'line' }
	},
	dividers: {
		header: { divider: 'line', dividerWhenNarrow: 'filled' },
		content: {},
		pane: { position: 'start', divider: 'line', dividerWhenNarrow: 'filled' },
		footer: { dividerWhenNarrow: 'line' }
	},
	dividersResponsive: {
		header: { divider: { narrow: 'filled', regular: 'line', wide: 'none' } },
		content: {},
		pane: { divider: { narrow: 'filled', regular: 'line', wide: 'none' } },
		footer: { divider: { regular: 'none', wide: 'line' } }
	},
	dividersNarrowOnly: {
		header: { divider: { narrow: 'line' } },
		content: {},
		pane: { divider: { narrow: 'line' } },
		footer: { divider: { narrow: 'filled' } }
	},
	dividerWins: {
		header: { divider: { regular: 'line' }, dividerWhenNarrow: 'filled' },
		content: {},
		pane: {
			divider: { wide: 'line' },
			dividerWhenNarrow: 'filled',
			position: { regular: 'start' },
			positionWhenNarrow: 'end'
		},
		footer: { divider: { regular: 'line' }, dividerWhenNarrow: 'filled' }
	},
	// Which Primer's types refuse, and its stylesheet draws.
	dividersFilled: {
		header: { divider: 'filled' as 'line' },
		content: {},
		pane: { divider: 'filled' as 'line' },
		sidebar: { divider: 'filled' as 'line' },
		footer: { divider: { regular: 'filled' as 'line' } }
	},
	dividersFilledWide: {
		header: { divider: { wide: 'filled' as 'line' } },
		content: {},
		pane: { divider: { wide: 'filled' as 'line' } }
	},
	paneStart: { content: {}, pane: { position: 'start', divider: 'line' } },
	paneNarrowStart: { ...four, pane: { positionWhenNarrow: 'start' } },
	paneResponsive: {
		content: {},
		pane: { position: { narrow: 'end', regular: 'start' }, divider: 'line' }
	},
	paneResponsiveEnd: {
		content: {},
		pane: {
			position: { narrow: 'start', regular: 'end' },
			divider: { narrow: 'filled', regular: 'line' }
		}
	},
	paneWideStart: {
		content: {},
		pane: { position: { narrow: 'end', wide: 'start' }, divider: 'line' }
	},
	paneWideEnd: {
		content: {},
		pane: { position: { narrow: 'start', wide: 'end' }, divider: 'line' }
	},
	paneSwitches: {
		content: {},
		pane: { position: { narrow: 'start', regular: 'end', wide: 'start' }, divider: 'line' }
	},
	paneSwitchesBack: {
		content: {},
		pane: { position: { narrow: 'end', regular: 'start', wide: 'end' }, divider: 'line' }
	},
	paneSticky: { content: {}, pane: { sticky: true } },
	paneOffset: { content: {}, pane: { sticky: true, offsetHeader: 64 } },
	paneOffsetUnit: { content: {}, pane: { sticky: true, offsetHeader: '4rem' } },
	small: {
		layout: { containerWidth: 'full' },
		...all({ padding: 'none' }),
		content: { width: 'full', padding: 'none' },
		pane: { width: 'small', padding: 'none' },
		sidebar: { width: 'small', padding: 'none' }
	},
	medium: {
		layout: { containerWidth: 'medium' },
		...all({ padding: 'condensed' }),
		content: { width: 'medium', padding: 'condensed' },
		pane: { width: 'medium', padding: 'condensed' },
		sidebar: { width: 'medium', padding: 'condensed' }
	},
	large: {
		layout: { containerWidth: 'large', padding: 'condensed', rowGap: 'condensed' },
		...all({ padding: 'normal' }),
		content: { width: 'large', padding: 'normal' },
		pane: { width: 'large', padding: 'normal' },
		sidebar: { width: 'large', padding: 'normal' }
	},
	xlarge: { layout: { containerWidth: 'xlarge' }, content: { width: 'xlarge' } },
	customWidth: {
		content: {},
		pane: { width: { min: '100px', default: '180px', max: '400px' } },
		sidebar: { width: { min: '100px', default: '210px', max: '400px' } }
	},
	hidden: all({ hidden: true }),
	hiddenNarrow: all({ hidden: { narrow: true } }),
	hiddenRegular: all({ hidden: { regular: true } }),
	hiddenWide: all({ hidden: { wide: true } }),
	hiddenOnlyRegular: all({ hidden: { narrow: false, regular: true, wide: false } }),
	sidebarEnd: { content: {}, sidebar: { position: 'end', divider: 'line' } },
	sidebarSticky: { content: {}, sidebar: { sticky: true } },
	sidebarFullscreen: {
		layout: { columnGap: 'none' },
		content: {},
		sidebar: {
			responsiveVariant: 'fullscreen',
			width: { min: '100px', default: '210px', max: '400px' },
			divider: 'line',
			padding: 'normal'
		}
	},
	labels: {
		header: { 'aria-label': 'Header' },
		content: { 'aria-label': 'Content' },
		pane: { 'aria-label': 'Pane' },
		sidebar: { 'aria-label': 'Sidebar' },
		footer: { 'aria-label': 'Footer' }
	},
	labelledBy: {
		header: { 'aria-labelledby': 'a' },
		content: { 'aria-labelledby': 'b' },
		pane: { 'aria-labelledby': 'c' },
		sidebar: { 'aria-labelledby': 'd' },
		footer: { 'aria-labelledby': 'e' }
	},
	named: { content: { as: 'div' }, pane: { id: 'pane' }, sidebar: { id: 'sidebar' } },
	custom: {
		layout: { class: 'mine', style: 'color:red', 'data-component': 'Mine' },
		...all({ class: 'mine', style: 'color:red', 'data-component': 'Mine' }),
		pane: { class: 'mine', style: 'color:red', 'data-component': 'Mine', offsetHeader: 8 }
	},
	resizable: { content: {}, pane: { resizable: true } },
	resizableStart: { content: {}, pane: { resizable: true, position: 'start', divider: 'none' } },
	resizableResponsive: {
		content: {},
		pane: {
			resizable: true,
			position: { narrow: 'end', regular: 'start' },
			divider: { narrow: 'filled', regular: 'none', wide: 'none' }
		}
	},
	resizableLine: { content: {}, pane: { resizable: true, divider: 'line' } },
	resizableLarge: {
		content: {},
		pane: { resizable: true, width: 'large', minWidth: 200, padding: 'normal' }
	},
	resizableCustom: { content: {}, pane: { resizable: true, width: customWidth } },
	resizableTold: { content: {}, pane: { resizable: true, currentWidth: 350, ...told } },
	resizableToldNothing: {
		content: {},
		pane: { resizable: true, currentWidth: undefined, ...told }
	},
	notResizable: { content: {}, pane: { currentWidth: 350, ...told } },
	sidebarResizable: { content: {}, sidebar: { resizable: true } },
	sidebarResizableEnd: { content: {}, sidebar: { resizable: true, position: 'end' } },
	sidebarResizableCustom: { content: {}, sidebar: { resizable: true, width: customWidth } },
	sidebarResizableTold: { content: {}, sidebar: { resizable: true, currentWidth: 400, ...told } },
	bothResizable: {
		layout: { columnGap: 'condensed' },
		header: {},
		content: {},
		pane: { resizable: true },
		sidebar: { resizable: true },
		footer: {}
	}
};

// Primer's markup with its CSS modules' hashed class names as this port names them, and without the
// custom properties whose values the port's stylesheet sets, from the attributes `asDrawn` leaves out.
export function asPorted(markup: string) {
	return withStylesInOrder(
		markup
			.replace(/prc-PageLayout-([A-Za-z]+)-[\w-]{5}(?=[ "])/g, '$1')
			.replace(/--(spacing[a-z-]*|pane-(min-|max-)?width|pane-width-size):[^;"]*;?/g, '')
			.replace(/--offset-header:0px;?/g, '')
	).replaceAll(' style=""', '');
}

// The port's markup without Svelte's comments, scoping class and spaces between elements, and the
// attributes its stylesheet reads where Primer has a style attribute.
export function asDrawn(markup: string) {
	return withStylesInOrder(
		withoutComments(markup)
			.replace(/ svelte-[a-z0-9]+(?=")/g, '')
			.replace(/> +(?=<)/g, '>')
			.replace(/ data-(padding|row-gap|column-gap)="[a-z]+"/g, '')
			.replace(/(class="(?:Pane|Sidebar)"[^>]*) data-width="[a-z]+"/g, '$1')
			.replace(/--pane-(min-|max-)?width:[^;"]*;?/g, '')
	).replaceAll(' style=""', '');
}
