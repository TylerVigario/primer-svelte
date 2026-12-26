// Test helpers, outside the package: what Primer draws for a SplitPageLayout. PageLayoutMarkup.ts has
// how to compare it with what the port draws.
import type {
	SplitPageLayoutContentProps,
	SplitPageLayoutFooterProps,
	SplitPageLayoutHeaderProps,
	SplitPageLayoutPaneProps,
	SplitPageLayoutProps,
	SplitPageLayoutSidebarProps
} from '../lib/SplitPageLayout/types.js';
import markup from './SplitPageLayoutMarkup.json';

/**
 * The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each case
 * in `layouts`. It logged nothing.
 */
export const primerMarkup: Record<string, string> = markup;

export type SplitPageLayoutCase = {
	layout?: SplitPageLayoutProps;
	header?: SplitPageLayoutHeaderProps;
	content?: SplitPageLayoutContentProps;
	pane?: SplitPageLayoutPaneProps;
	sidebar?: SplitPageLayoutSidebarProps;
	footer?: SplitPageLayoutFooterProps;
};

const named = (name: string) => ({
	class: `my-${name}`,
	style: 'color:red',
	'data-component': name
});

export const layouts: Record<string, SplitPageLayoutCase> = {
	default: { content: {}, pane: {} },
	everything: { header: {}, content: {}, pane: {}, sidebar: {}, footer: {} },
	otherwise: {
		header: { padding: 'none', divider: 'none' },
		content: { width: 'full', padding: 'none' },
		pane: { position: 'end', sticky: false, padding: 'none', divider: 'none' },
		sidebar: { position: 'end', padding: 'none', divider: 'none' },
		footer: { padding: 'none', divider: 'none' }
	},
	responsive: {
		content: {},
		pane: {
			position: { narrow: 'end', regular: 'start' },
			divider: { narrow: 'filled', regular: 'line' }
		}
	},
	resizable: { content: {}, pane: { resizable: true }, sidebar: { resizable: true } },
	told: {
		content: { as: 'div', 'aria-label': 'Content' },
		pane: { id: 'pane', width: 'large', hidden: { narrow: true } },
		sidebar: { sticky: true, width: 'small', responsiveVariant: 'fullscreen' }
	},
	named: {
		layout: { class: 'my-layout' },
		header: named('header'),
		content: named('content'),
		pane: named('pane'),
		sidebar: named('sidebar'),
		footer: named('footer')
	}
};
