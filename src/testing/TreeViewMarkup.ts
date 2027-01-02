// Test helpers, outside the package: what Primer draws for a TreeView, and how to compare it with what the port
// draws.
import { asDrawn as asDrawnButton, asPorted as asPortedButton } from './ButtonMarkup.js';
import { withoutComments } from './RadioGroupMarkup.js';
import markup from './TreeViewMarkup.json';

/** An item of a TreeView, and what is in it. */
export type TreeItemCase = {
	id: string;
	/** Its text, which is its id unless it is given. */
	text?: string;
	props?: {
		as?: 'a' | 'button' | 'li';
		href?: string;
		class?: string;
		title?: string;
		current?: boolean;
		defaultExpanded?: boolean;
		expanded?: boolean | null;
		containIntrinsicSize?: string;
		'aria-label'?: string;
		'aria-labelledby'?: string;
	} & Record<string, unknown>;
	/** A handle before its chevron. */
	hasHandle?: boolean;
	/** What is before its text: a folder, or the first letter of its id, with this label. */
	leading?: { isFolder?: boolean; label?: string };
	/** What is after its text, with this label. */
	trailing?: { text: string; label?: string };
	actions?: { label: string; count?: number; class?: string }[];
	/** The items inside it. */
	items?: TreeItemCase[];
	subTree?: {
		state?: 'initial' | 'loading' | 'done' | 'error';
		count?: number;
		'aria-label'?: string;
	};
};

export type TreeCase = {
	tree?: { flat?: boolean; truncate?: boolean; class?: string; 'aria-labelledby'?: string };
	items: TreeItemCase[];
};

const folder = { isFolder: true };
const open = { defaultExpanded: true };
const long =
	'a name that is much longer than there is any room for in a tree that is 320 pixels wide';

export const trees: Record<string, TreeCase> = {
	plain: { items: [{ id: 'one' }, { id: 'two' }] },
	folders: {
		items: [
			{
				id: 'src',
				leading: folder,
				props: open,
				items: [
					{ id: 'lib', leading: folder, props: open, items: [{ id: 'deep' }, { id: 'deeper' }] },
					{ id: 'test', leading: folder, items: [{ id: 'hidden' }] },
					{ id: 'app.js', props: { current: true } }
				]
			},
			{ id: 'readme' }
		]
	},
	visuals: {
		items: [
			{
				id: 'added',
				leading: { label: 'File' },
				trailing: { text: '+', label: 'Added' },
				props: { class: 'mine', title: 'mine' }
			},
			{ id: 'bare', leading: {}, trailing: { text: '-' } }
		]
	},
	names: {
		items: [
			{ id: 'labelled', props: { ...open, 'aria-label': 'Its name' }, items: [{ id: 'one' }] },
			{ id: 'by', props: { ...open, 'aria-labelledby': 'heading' }, items: [{ id: 'two' }] },
			{ id: 'own', props: open, items: [{ id: 'three' }], subTree: { 'aria-label': 'Its items' } }
		]
	},
	actions: {
		items: [
			{ id: 'one', actions: [{ label: 'Add' }] },
			{
				id: 'several',
				actions: [
					{ label: 'Comments', count: 3 },
					{ label: 'More', class: 'mine' }
				],
				props: { ...open, 'aria-label': 'Its name' },
				items: [{ id: 'in it' }]
			}
		]
	},
	'a handle': {
		items: [
			{ id: 'folder', hasHandle: true, props: open, items: [{ id: 'in it' }] },
			{ id: 'file', hasHandle: true }
		]
	},
	flat: { tree: { flat: true }, items: [{ id: 'one', leading: folder }, { id: 'two' }] },
	'flat, with items inside': {
		tree: { flat: true },
		items: [{ id: 'one', props: open, items: [{ id: 'two' }] }]
	},
	'a long name': { tree: { class: 'mine' }, items: [{ id: 'long', text: long, leading: folder }] },
	'a long name, in lines': {
		tree: { truncate: false },
		items: [{ id: 'long', text: long, leading: folder, items: [{ id: 'in it' }] }]
	},
	'drawn when seen': {
		items: [
			{ id: 'one', props: { containIntrinsicSize: '2rem', current: true } },
			{ id: 'two', props: { containIntrinsicSize: '2rem' } }
		]
	},
	links: {
		items: [
			{ id: 'home', props: { as: 'a', href: '#home', current: true } },
			{ id: 'button', props: { as: 'button' } },
			{ id: 'item', props: { as: 'li' } }
		]
	},
	'a link with items inside': {
		items: [
			{
				id: 'guides',
				props: { as: 'a', href: '#guides', ...open },
				items: [{ id: 'start', props: { as: 'a', href: '#start' } }]
			}
		]
	},
	loading: { items: [{ id: 'src', props: open, items: [], subTree: { state: 'loading' } }] },
	'loading several': {
		items: [{ id: 'src', props: open, items: [], subTree: { state: 'loading', count: 6 } }]
	},
	empty: {
		items: [
			{ id: 'none', props: open, items: [] },
			{ id: 'closed', items: [] }
		]
	},
	'not loaded': { items: [{ id: 'src', props: open, items: [], subTree: { state: 'initial' } }] }
};

/** What the server test draws. */
export const served: TreeCase = {
	items: [trees.folders.items[0], trees['a link with items inside'].items[0], ...trees.empty.items]
};

/** The markup Primer React 38.50.0 draws in Chromium for each case in `trees`, without the paths of its icons. */
export const primerMarkup: Record<string, string> = markup;

/** Markup with each id numbered that is made for one, and what refers to it. */
function withIdsNumbered(html: string) {
	const made = /^(_r_\w+_|[cs]\d+(-[a-z-]+)?)$/;
	const ids = [...html.matchAll(/ id="([^"]*)"/g)]
		.map(([, id]) => id)
		.filter((id) => made.test(id));
	return html.replace(
		/ (id|aria-labelledby|aria-describedby)="([^"]*)"/g,
		(_, name: string, value: string) => {
			const numbered = value.split(' ').map((id) => (ids.includes(id) ? ids.indexOf(id) : id));
			return ` ${name}="${numbered.join(' ')}"`;
		}
	);
}

/** Primer's markup with the items inside a link beside it. */
export const withItemsBeside = (html: string) =>
	html.replace(/(<ul role="group".*<\/ul>)<\/a>/s, '</a>$1');

/**
 * Primer's markup as the port draws it: without the classes that begin with PRIVATE_, the inline styles and a
 * label that nobody gets, and with the lines of what is loading as wide as Primer's stylesheet has them.
 */
export const asPorted = (html: string) =>
	asPortedButton(
		withIdsNumbered(
			withItemsBeside(html)
				.replace(/ prc-Skeleton-skeleton-\w{5}/g, '')
				.replace(/prc-(?:TreeView|Skeleton\w*)-(\w+)-[\w-]{5}(?=[ "])/g, '$1')
				.replace(/PRIVATE_[\w-]+ ?/g, '')
				.replace(/style="--level: \d; ?/g, 'style="')
				.replaceAll('TreeViewVisuallyHidden', 'InternalVisuallyHidden')
				.replace(/ TreeViewItemToggleHover TreeViewItemToggleEnd/g, '')
				.replace(/ TreeViewItemTrailingActionButton/g, '')
				.replace(/ TreeViewItemSkeleton|(?<=ContainerStyle) (?=")/g, '')
				.replace(/<div class="InternalVisuallyHidden" aria-hidden="true"><\/div>/g, '')
				.replace(
					/(?<=TreeItemSkeletonTextStyles[^>]*style="width: )100%/g,
					'var(--tree-item-loading-width)'
				)
				.replace(
					/<div style="grid-area: spacer; display: flex;"><div style="width: 100%; display: flex;">(.*?)<\/div><\/div>(?=<div (?:class="TreeViewItem(?:Toggle|LeadingAction)|id="))/g,
					'<div class="TreeViewItemSpacer">$1</div>'
				)
				.replace(/style="list-style: none; padding: 0px; margin: 0px;"/g, 'class="TreeViewSubTree"')
				.replace(/class="fgColor-muted [\w-]+" data-component="Text"/g, 'class="Message"')
				.replace(/ style=""/g, '')
		)
	);

/** The port's markup, to compare with Primer's, without the spaces that Svelte leaves between elements. */
export const asDrawn = (html: string) =>
	asDrawnButton(
		withIdsNumbered(
			withoutComments(html)
				.replace(/ (id|aria-owns)="[^"]*-sub-tree"/g, '')
				.replace(/ style=""/g, '')
				.replace(/>\s+(?=<)/g, '>')
		)
	);
