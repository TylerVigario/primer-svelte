// Test helpers, outside the package: what Primer draws for a CounterLabel, and how to compare it with
// what the port draws.
import type { CounterLabelProps } from '../lib/CounterLabel/types.js';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `counterLabels`, with its non-breaking space written as an entity. It logged nothing.
export const primerMarkup = {
	empty:
		'<span aria-hidden="true" data-variant="secondary" data-component="CounterLabel" class="prc-CounterLabel-CounterLabel-X-kRU"></span><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">&nbsp;()</span>',
	plain:
		'<span aria-hidden="true" data-variant="secondary" data-component="CounterLabel" class="prc-CounterLabel-CounterLabel-X-kRU">12</span><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">&nbsp;(12)</span>',
	zero: '<span aria-hidden="true" data-variant="secondary" data-component="CounterLabel" class="prc-CounterLabel-CounterLabel-X-kRU">0</span><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">&nbsp;(0)</span>',
	primary:
		'<span aria-hidden="true" data-variant="primary" data-component="CounterLabel" class="prc-CounterLabel-CounterLabel-X-kRU">12</span><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">&nbsp;(12)</span>',
	scheme:
		'<span aria-hidden="true" data-variant="primary" data-component="CounterLabel" class="prc-CounterLabel-CounterLabel-X-kRU">12</span><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">&nbsp;(12)</span>',
	both: '<span aria-hidden="true" data-variant="primary" data-component="CounterLabel" class="prc-CounterLabel-CounterLabel-X-kRU">12</span><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">&nbsp;(12)</span>',
	custom:
		'<span aria-hidden="true" data-variant="secondary" id="count" title="Open" data-component="Mine" class="mine prc-CounterLabel-CounterLabel-X-kRU">12</span><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">&nbsp;(12)</span>',
	overridden:
		'<span aria-hidden="false" data-variant="mine" data-component="CounterLabel" class="prc-CounterLabel-CounterLabel-X-kRU">12</span><span class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">&nbsp;(12)</span>'
};

// Each case: the CounterLabel's props, and `text`, its content.
export const counterLabels: Record<
	keyof typeof primerMarkup,
	CounterLabelProps & { text?: string | number }
> = {
	empty: {},
	plain: { text: '12' },
	zero: { text: 0 },
	primary: { variant: 'primary', text: '12' },
	scheme: { scheme: 'primary', text: '12' },
	both: { scheme: 'secondary', variant: 'primary', text: '12' },
	custom: { class: 'mine', id: 'count', title: 'Open', 'data-component': 'Mine', text: '12' },
	overridden: { 'aria-hidden': 'false', 'data-variant': 'mine', text: '12' }
};

// Primer's markup with its CSS modules' hashed class names as this port names them.
export function asPorted(markup: string) {
	return markup.replace(
		/prc-(CounterLabel|VisuallyHidden)-(CounterLabel|VisuallyHidden)-[\w-]{5}(?=[ "])/g,
		'$1'
	);
}

// The port's markup without Svelte's comments and scoping classes, and with a non-breaking space
// written as an entity, as a browser writes it.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replaceAll('\u00a0', '&nbsp;')
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '');
}
