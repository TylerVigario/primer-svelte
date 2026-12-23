// Test helpers, outside the package: what Primer draws for a Heading, and how to compare it with
// what the port draws.
import type { HeadingProps } from '../lib/Heading/types.js';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `headings`, which logged nothing.
export const primerMarkup = {
	empty: '<h2 class="prc-Heading-Heading-MtWFE" data-component="Heading"></h2>',
	plain: '<h2 class="prc-Heading-Heading-MtWFE" data-component="Heading">Title</h2>',
	h1: '<h1 class="prc-Heading-Heading-MtWFE" data-component="Heading">Title</h1>',
	h6: '<h6 class="prc-Heading-Heading-MtWFE" data-component="Heading">Title</h6>',
	large:
		'<h2 class="prc-Heading-Heading-MtWFE" data-variant="large" data-component="Heading">Title</h2>',
	medium:
		'<h3 class="prc-Heading-Heading-MtWFE" data-variant="medium" data-component="Heading">Title</h3>',
	small:
		'<h4 class="prc-Heading-Heading-MtWFE" data-variant="small" data-component="Heading">Title</h4>',
	custom:
		'<h3 class="mine prc-Heading-Heading-MtWFE" data-variant="small" data-component="Mine" id="h" title="Tip">Title</h3>'
};

// Each case: the Heading's props, and `text`, its content.
export const headings: Record<keyof typeof primerMarkup, HeadingProps & { text?: string }> = {
	empty: {},
	plain: { text: 'Title' },
	h1: { as: 'h1', text: 'Title' },
	h6: { as: 'h6', text: 'Title' },
	large: { variant: 'large', text: 'Title' },
	medium: { as: 'h3', variant: 'medium', text: 'Title' },
	small: { as: 'h4', variant: 'small', text: 'Title' },
	custom: {
		as: 'h3',
		class: 'mine',
		id: 'h',
		title: 'Tip',
		variant: 'small',
		'data-component': 'Mine',
		text: 'Title'
	}
};

// Primer's markup with its CSS module's hashed class name as this port names it.
export function asPorted(markup: string) {
	return markup.replace(/prc-Heading-Heading-[\w-]{5}(?=[ "])/g, 'Heading');
}

// The port's markup without Svelte's comments and scoping classes.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '');
}
