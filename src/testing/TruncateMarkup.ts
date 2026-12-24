// Test helpers, outside the package: what Primer draws for a Truncate, and how to compare it with
// what the port draws.
import Link from '../lib/Link/Link.svelte';
import type { TruncateAs, TruncateProps } from '../lib/Truncate/types.js';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `truncates`, which logged nothing.
export const primerMarkup = {
	empty:
		'<div class="prc-Truncate-Truncate-2G1eo" title="Name" style="--truncate-max-width:125px"></div>',
	plain:
		'<div class="prc-Truncate-Truncate-2G1eo" title="Name" style="--truncate-max-width:125px">Name</div>',
	inline:
		'<div class="prc-Truncate-Truncate-2G1eo" data-inline="true" title="Name" style="--truncate-max-width:125px">Name</div>',
	expandable:
		'<div class="prc-Truncate-Truncate-2G1eo" data-expandable="true" title="Name" style="--truncate-max-width:125px">Name</div>',
	off: '<div class="prc-Truncate-Truncate-2G1eo" data-expandable="false" data-inline="false" title="Name" style="--truncate-max-width:125px">Name</div>',
	pixels:
		'<div class="prc-Truncate-Truncate-2G1eo" title="Name" style="--truncate-max-width:250px">Name</div>',
	zero: '<div class="prc-Truncate-Truncate-2G1eo" title="Name" style="--truncate-max-width:0px">Name</div>',
	share:
		'<div class="prc-Truncate-Truncate-2G1eo" title="Name" style="--truncate-max-width:50%">Name</div>',
	span: '<span class="prc-Truncate-Truncate-2G1eo" data-inline="true" title="Name" style="--truncate-max-width:125px">Name</span>',
	anchor:
		'<a href="/" class="prc-Truncate-Truncate-2G1eo" title="Name" style="--truncate-max-width:125px">Name</a>',
	link: '<a class="prc-Truncate-Truncate-2G1eo prc-Link-Link-9ZwDx" data-component="Link" data-muted="true" data-inline="true" href="/" title="Name" style="--truncate-max-width:300px">Name</a>',
	blockLink:
		'<a class="prc-Truncate-Truncate-2G1eo prc-Link-Link-9ZwDx" data-component="Link" href="/" title="Name" style="--truncate-max-width:125px">Name</a>',
	custom:
		'<div id="name" data-component="Mine" class="mine prc-Truncate-Truncate-2G1eo" title="Name" style="color:red;--truncate-max-width:90px">Name</div>'
};

// Each case: the Truncate's props, and `text`, its content.
export const truncates: Record<
	keyof typeof primerMarkup,
	TruncateProps<TruncateAs> & { text?: string }
> = {
	empty: { title: 'Name' },
	plain: { title: 'Name', text: 'Name' },
	inline: { title: 'Name', inline: true, text: 'Name' },
	expandable: { title: 'Name', expandable: true, text: 'Name' },
	off: { title: 'Name', inline: false, expandable: false, text: 'Name' },
	pixels: { title: 'Name', maxWidth: 250, text: 'Name' },
	zero: { title: 'Name', maxWidth: 0, text: 'Name' },
	share: { title: 'Name', maxWidth: '50%', text: 'Name' },
	span: { as: 'span', title: 'Name', inline: true, text: 'Name' },
	anchor: { as: 'a', href: '/', title: 'Name', text: 'Name' },
	link: {
		as: Link,
		href: '/',
		title: 'Name',
		inline: true,
		muted: true,
		maxWidth: 300,
		text: 'Name'
	},
	blockLink: { as: Link, href: '/', title: 'Name', text: 'Name' },
	custom: {
		title: 'Name',
		class: 'mine',
		id: 'name',
		style: 'color:red',
		'data-component': 'Mine',
		maxWidth: 90,
		text: 'Name'
	}
};

// Primer's markup with its CSS modules' hashed class names as this port names them.
export function asPorted(markup: string) {
	return markup.replace(/prc-(Truncate|Link)-(?:Truncate|Link)-[\w-]{5}(?=[ "])/g, '$1');
}

// The port's markup without Svelte's comments and scoping classes, and with its styles spaced as
// React's server spaces them.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '')
		.replace(
			/ style="([^"]*)"/g,
			(_, style: string) => ` style="${style.replace(/\s*([:;])\s*/g, '$1').replace(/;$/, '')}"`
		);
}
