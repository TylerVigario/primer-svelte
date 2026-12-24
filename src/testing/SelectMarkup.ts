// Test helpers, outside the package: what Primer draws for a Select, and how to compare it with what
// the port draws.

import type Selects from '../lib/Select/Selects.test.svelte';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// Select that Select's specs draw.
export const primerMarkup = {
	plain:
		'<span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="s" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">Choice one</option><option value="two" data-component="Select.Option">Choice two</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span>',
	placeholder:
		'<span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="s" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="true" data-component="Select"><option value="" data-component="Select.Option">Pick one</option><option value="one" data-component="Select.Option">Choice one</option><option value="two" data-component="Select.Option">Choice two</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span>',
	everything:
		'<span class="prc-Select-TextInputWrapper-5NYFF mine prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-block="true" data-disabled="true" data-size="large" data-no-trailing-action="true" data-validation="error" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="s" name="size" required="" disabled="" aria-invalid="true" class="prc-Select-Select-dJWwD prc-Select-Disabled-56BAq" data-hasplaceholder="true" data-component="Select"><option value="" disabled="" hidden="" data-component="Select.Option">Pick one</option><optgroup label="Group" class="grp" data-component="Select.OptGroup"><option value="one" class="opt" data-component="Select.Option">Choice one</option><option value="two" disabled="" data-component="Select.Option" selected="">Choice two</option></optgroup></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span>',
	success:
		'<span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-size="small" data-no-trailing-action="true" data-validation="success" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="s" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">Choice one</option><option value="two" data-component="Select.Option" selected="">Choice two</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span>',
	rawOptions:
		'<span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="s" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one">One</option><option value="two" selected="">Two</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span>'
};

// Primer's markup with the port's departure from it: a Select with a placeholder and no
// defaultValue starts on the placeholder, which is drawn selected.
export const portedMarkup: typeof primerMarkup = {
	...primerMarkup,
	placeholder: primerMarkup.placeholder.replace(
		'<option value="" data-component="Select.Option">',
		'<option value="" data-component="Select.Option" selected="">'
	)
};

// Primer's markup with its CSS modules' hashed class names as this port names them: Select's class
// for the wrapper is Select-TextInputWrapper, which keeps it apart from the wrapper's own.
export function asPorted(markup: string) {
	return markup
		.replace(/prc-Select-TextInputWrapper-[\w-]{5}(?=[ "])/g, 'Select-TextInputWrapper')
		.replace(/prc-[A-Za-z]+-([A-Za-z]+)-[\w-]{5}(?=[ "])/g, '$1');
}

// The port's markup without Svelte's comments and scoping classes.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '');
}

type SelectsProps = Parameters<typeof Selects>[1];

const two = [
	{ value: 'one', text: 'Choice one' },
	{ value: 'two', text: 'Choice two' }
];

// Each Select as Primer's markup was drawn, given as the test fixture takes it.
export const selects: Record<keyof typeof primerMarkup, SelectsProps> = {
	plain: { id: 's', options: two },
	placeholder: { id: 's', placeholder: 'Pick one', options: two },
	everything: {
		id: 's',
		name: 'size',
		class: 'mine',
		block: true,
		disabled: true,
		required: true,
		size: 'large',
		validationStatus: 'error',
		placeholder: 'Pick one',
		defaultValue: 'two',
		groups: [
			{
				label: 'Group',
				class: 'grp',
				options: [
					{ value: 'one', class: 'opt', text: 'Choice one' },
					{ value: 'two', disabled: true, text: 'Choice two' }
				]
			}
		]
	},
	success: {
		id: 's',
		size: 'small',
		validationStatus: 'success',
		defaultValue: 'two',
		options: two
	},
	rawOptions: {
		id: 's',
		defaultValue: 'two',
		raw: true,
		options: [
			{ value: 'one', text: 'One' },
			{ value: 'two', text: 'Two' }
		]
	}
};

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for a Select
// given a value, with a change handler. In Chromium 160, React 19.3.1 sets a given value as the
// select's value and draws no option selected, so these are compared with the server's markup only.
export const primerValueMarkup = {
	value:
		'<span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="s" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">Choice one</option><option value="two" data-component="Select.Option" selected="">Choice two</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span>',
	valueAndPlaceholder:
		'<span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="s" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="true" data-component="Select"><option value="" data-component="Select.Option">Pick one</option><option value="one" data-component="Select.Option">Choice one</option><option value="two" data-component="Select.Option" selected="">Choice two</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span>'
};

// Each Select given a value as Primer's markup was drawn, given as the test fixture takes it.
export const valueSelects: Record<keyof typeof primerValueMarkup, SelectsProps> = {
	value: { id: 's', value: 'two', options: two },
	valueAndPlaceholder: { id: 's', value: 'two', placeholder: 'Pick one', options: two }
};
