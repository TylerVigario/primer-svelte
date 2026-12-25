// Test helpers, outside the package: what Primer draws for a SubNav, and how to compare it with what
// the port draws.
import type { SubNavLinkProps, SubNavLinksProps, SubNavProps } from '../lib/SubNav/types.js';

export { asDrawn, withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `subNavs`. It logged nothing.
export const primerMarkup = {
	empty:
		'<nav class="SubNav prc-SubNav-SubNav-rFG0y" data-component="SubNav"><div class="SubNav-body prc-SubNav-Body-lEnuM"></div></nav>',
	story:
		'<nav class="SubNav prc-SubNav-SubNav-rFG0y" aria-label="Main" data-component="SubNav"><div class="SubNav-body prc-SubNav-Body-lEnuM"><div class="prc-SubNav-Links-2ibrQ" data-component="SubNav.Links"><a class="prc-SubNav-Link-iCE7h" data-selected="true" aria-current="true" href="#Home" data-component="SubNav.Link">Home</a><a class="prc-SubNav-Link-iCE7h" href="#Documentation" data-component="SubNav.Link">Documentation</a><a class="prc-SubNav-Link-iCE7h" href="#Support" data-component="SubNav.Link">Support</a></div></div></nav>',
	label:
		'<nav class="SubNav prc-SubNav-SubNav-rFG0y" aria-label="Main" data-component="SubNav"><div class="SubNav-body prc-SubNav-Body-lEnuM"><div class="prc-SubNav-Links-2ibrQ" data-component="SubNav.Links"><a class="prc-SubNav-Link-iCE7h" data-selected="true" aria-current="true" href="#Home" data-component="SubNav.Link">Home</a><a class="prc-SubNav-Link-iCE7h" href="#Documentation" data-component="SubNav.Link">Documentation</a><a class="prc-SubNav-Link-iCE7h" href="#Support" data-component="SubNav.Link">Support</a></div></div></nav>',
	bothLabels:
		'<nav class="SubNav prc-SubNav-SubNav-rFG0y" aria-label="Two" data-component="SubNav"><div class="SubNav-body prc-SubNav-Body-lEnuM"><div class="prc-SubNav-Links-2ibrQ" data-component="SubNav.Links"><a class="prc-SubNav-Link-iCE7h" data-selected="true" aria-current="true" href="#Home" data-component="SubNav.Link">Home</a><a class="prc-SubNav-Link-iCE7h" href="#Documentation" data-component="SubNav.Link">Documentation</a><a class="prc-SubNav-Link-iCE7h" href="#Support" data-component="SubNav.Link">Support</a></div></div></nav>',
	actions:
		'<nav class="SubNav prc-SubNav-SubNav-rFG0y" aria-label="Main" data-component="SubNav"><div class="SubNav-body prc-SubNav-Body-lEnuM"><div class="prc-SubNav-Links-2ibrQ" data-component="SubNav.Links"><a class="prc-SubNav-Link-iCE7h" data-selected="true" aria-current="true" href="#Home" data-component="SubNav.Link">Home</a><a class="prc-SubNav-Link-iCE7h" href="#Documentation" data-component="SubNav.Link">Documentation</a><a class="prc-SubNav-Link-iCE7h" href="#Support" data-component="SubNav.Link">Support</a></div></div><div class="SubNav-actions prc-SubNav-Actions-iCuaN"><button type="button">Act</button></div></nav>',
	bare: '<nav class="SubNav prc-SubNav-SubNav-rFG0y" aria-label="Main" data-component="SubNav"><div class="SubNav-body prc-SubNav-Body-lEnuM"><a class="prc-SubNav-Link-iCE7h" data-selected="true" aria-current="true" href="#a" data-component="SubNav.Link">A</a><a class="prc-SubNav-Link-iCE7h" data-selected="false" aria-current="false" href="#b" data-component="SubNav.Link">B</a></div></nav>',
	groups:
		'<nav class="SubNav prc-SubNav-SubNav-rFG0y" aria-label="Main" data-component="SubNav"><div class="SubNav-body prc-SubNav-Body-lEnuM"><div class="prc-SubNav-Links-2ibrQ" data-component="SubNav.Links"><a class="prc-SubNav-Link-iCE7h" data-selected="true" aria-current="true" href="#Home" data-component="SubNav.Link">Home</a><a class="prc-SubNav-Link-iCE7h" href="#Documentation" data-component="SubNav.Link">Documentation</a><a class="prc-SubNav-Link-iCE7h" href="#Support" data-component="SubNav.Link">Support</a></div><b>More</b><div class="prc-SubNav-Links-2ibrQ" data-component="SubNav.Links"><a class="prc-SubNav-Link-iCE7h" href="#c" data-component="SubNav.Link">C</a></div></div></nav>',
	custom:
		'<nav class="mine SubNav prc-SubNav-SubNav-rFG0y" aria-label="Main" id="me" data-component="SubNav"><div class="SubNav-body prc-SubNav-Body-lEnuM"><div class="yours prc-SubNav-Links-2ibrQ" id="you" data-component="SubNav.Links"><a class="theirs prc-SubNav-Link-iCE7h" data-selected="true" aria-current="page" id="them" data-component="SubNav.Link">A</a></div></div></nav>'
};

// A case: the SubNav's props, `links`, its links, each its props and its text, in a SubNav.Links with
// the props `group`, or in none where it is null, `more`, whether a <b> and a group of one link
// follow, and `action`, whether it has a button for its actions.
export type SubNavCase = {
	nav?: Omit<SubNavProps, 'actions' | 'children' | 'ref'>;
	group?: Omit<SubNavLinksProps, 'children' | 'ref'> | null;
	links?: [Omit<SubNavLinkProps, 'children' | 'ref'>, string][];
	more?: boolean;
	action?: boolean;
};

const links: SubNavCase['links'] = [
	[{ href: '#Home', selected: true }, 'Home'],
	[{ href: '#Documentation' }, 'Documentation'],
	[{ href: '#Support' }, 'Support']
];

export const subNavs: Record<keyof typeof primerMarkup, SubNavCase> = {
	empty: {},
	story: { nav: { 'aria-label': 'Main' }, links },
	label: { nav: { label: 'Main' }, links },
	bothLabels: { nav: { label: 'One', 'aria-label': 'Two' }, links },
	actions: { nav: { 'aria-label': 'Main' }, links, action: true },
	bare: {
		nav: { 'aria-label': 'Main' },
		group: null,
		links: [
			[{ href: '#a', selected: true }, 'A'],
			[{ href: '#b', selected: false }, 'B']
		]
	},
	groups: { nav: { 'aria-label': 'Main' }, links, more: true },
	custom: {
		nav: { class: 'mine', id: 'me', 'data-component': 'Mine', 'aria-label': 'Main' },
		group: { class: 'yours', id: 'you', 'data-component': 'Yours' },
		links: [
			[
				{
					class: 'theirs',
					id: 'them',
					'data-component': 'Theirs',
					'aria-current': 'page',
					selected: true
				},
				'A'
			]
		]
	}
};

// Primer's markup as this port draws it: its CSS modules' hashed class names without the hash, and
// SubNav, which it draws both ways, once.
export function asPorted(markup: string) {
	return markup
		.replace(/ prc-SubNav-SubNav-[\w-]{5}(?=")/g, '')
		.replace(/prc-SubNav-([A-Za-z]+)-[\w-]{5}(?=")/g, '$1');
}
