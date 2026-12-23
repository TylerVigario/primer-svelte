// Test helpers, outside the package: what Primer draws for a Link, and how to compare it with
// what the port draws.
import type { LinkProps } from '../lib/Link/types.js';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `links`, which logged nothing.
export const primerMarkup = {
	empty: '<a class="prc-Link-Link-9ZwDx" data-component="Link"></a>',
	plain: '<a class="prc-Link-Link-9ZwDx" data-component="Link" href="/">Home</a>',
	muted: '<a class="prc-Link-Link-9ZwDx" data-component="Link" data-muted="true" href="/">Home</a>',
	notMuted:
		'<a class="prc-Link-Link-9ZwDx" data-component="Link" data-muted="false" href="/">Home</a>',
	inline:
		'<a class="prc-Link-Link-9ZwDx" data-component="Link" data-inline="true" href="/">Home</a>',
	notInline:
		'<a class="prc-Link-Link-9ZwDx" data-component="Link" data-inline="false" href="/">Home</a>',
	hoverColor: '<a class="prc-Link-Link-9ZwDx" data-component="Link" href="/">Home</a>',
	button: '<button class="prc-Link-Link-9ZwDx" data-component="Link" type="button">Go</button>',
	span: '<span class="prc-Link-Link-9ZwDx" data-component="Link">Home</span>',
	custom:
		'<button class="mine prc-Link-Link-9ZwDx" data-component="Mine" data-muted="true" data-inline="true" id="l" title="Tip" disabled="">Go</button>',
	underlined:
		'<div data-a11y-link-underlines="true"><a class="prc-Link-Link-9ZwDx" data-component="Link" data-inline="true" href="/">Home</a></div>',
	underlinedMuted:
		'<div data-a11y-link-underlines="true"><a class="prc-Link-Link-9ZwDx" data-component="Link" data-muted="true" data-inline="true" href="/">Home</a></div>',
	underlinedNotInline:
		'<div data-a11y-link-underlines="true"><a class="prc-Link-Link-9ZwDx" data-component="Link" href="/">Home</a></div>',
	underlinedButton:
		'<div data-a11y-link-underlines="true"><button class="prc-Link-Link-9ZwDx" data-component="Link" data-inline="true" type="button">Go</button></div>',
	notUnderlined:
		'<div data-a11y-link-underlines="false"><a class="prc-Link-Link-9ZwDx" data-component="Link" data-inline="true" href="/">Home</a></div>'
};

// A case: the Link's props, as an a's or a button's, `text`, its content, and `underlines`, when
// given, the data-a11y-link-underlines of a div it is drawn in.
export type LinkCase = Omit<LinkProps<'a'>, 'as'> &
	Omit<LinkProps<'button'>, 'as'> & {
		as?: 'a' | 'button' | 'span';
		text?: string;
		underlines?: 'true' | 'false';
	};

export const links: Record<keyof typeof primerMarkup, LinkCase> = {
	empty: {},
	plain: { href: '/', text: 'Home' },
	muted: { href: '/', muted: true, text: 'Home' },
	notMuted: { href: '/', muted: false, text: 'Home' },
	inline: { href: '/', inline: true, text: 'Home' },
	notInline: { href: '/', inline: false, text: 'Home' },
	hoverColor: { href: '/', hoverColor: 'accent.fg', text: 'Home' },
	button: { as: 'button', type: 'button', text: 'Go' },
	span: { as: 'span', text: 'Home' },
	custom: {
		as: 'button',
		class: 'mine',
		id: 'l',
		title: 'Tip',
		disabled: true,
		muted: true,
		inline: true,
		'data-component': 'Mine',
		text: 'Go'
	},
	underlined: { underlines: 'true', href: '/', inline: true, text: 'Home' },
	underlinedMuted: { underlines: 'true', href: '/', inline: true, muted: true, text: 'Home' },
	underlinedNotInline: { underlines: 'true', href: '/', text: 'Home' },
	underlinedButton: { underlines: 'true', as: 'button', type: 'button', inline: true, text: 'Go' },
	notUnderlined: { underlines: 'false', href: '/', inline: true, text: 'Home' }
};

// Primer's markup with its CSS module's hashed class name as this port names it.
export function asPorted(markup: string) {
	return markup.replace(/prc-Link-Link-[\w-]{5}(?=[ "])/g, 'Link');
}

// The port's markup without Svelte's comments and scoping classes.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '');
}
