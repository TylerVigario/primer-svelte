// Test helpers, outside the package: what Primer draws for its TextInputWrapper and
// TextInputBaseWrapper, and how to compare it with what the port draws.

import type Wrapped from '../lib/internal/components/TextInputWrapper/Wrapped.test.svelte';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// wrapper that the wrapper's specs draw.
export const primerMarkup = {
	bare: '<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><input type="text"/></span>',
	contrast:
		'<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-contrast="true" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><input type="text"/></span>',
	monospace:
		'<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-monospace="true" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><input type="text"/></span>',
	variantSmall:
		'<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-variant="small" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><input type="text"/></span>',
	variantLarge:
		'<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-variant="large" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><input type="text"/></span>',
	leading:
		'<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-leading-visual="true" data-no-trailing-visual="true"><span class="TextInput-icon">Q</span><input type="text"/></span>',
	trailing:
		'<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-trailing-visual="true"><input type="text"/><span class="TextInput-icon">Q</span></span>',
	trailingAction:
		'<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-focused="true" data-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><input type="text"/><span class="TextInput-icon">Q</span></span>',
	largeBoth:
		'<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-size="large" data-no-trailing-action="true" data-component="TextInput" data-leading-visual="true" data-trailing-visual="true"><span class="TextInput-icon">Q</span><input type="text"/><span class="TextInput-icon">R</span></span>',
	widths:
		'<span class="mine prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" style="width:300px;min-width:10em;max-width:400px" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true" id="w"><input type="text"/></span>',
	styled:
		'<span class="prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" style="width:200px;color:red" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><input type="text"/></span>',
	textarea:
		'<span class="prc-components-TextInputBaseWrapper-wY-n0" data-block="true" data-no-trailing-action="true" data-component="TextInput"><textarea></textarea></span>'
};

type WrappedProps = Parameters<typeof Wrapped>[1];

// Each wrapper as Primer's markup was drawn, given as the test fixture takes it.
export const wrappers: Record<keyof typeof primerMarkup, WrappedProps> = {
	bare: {},
	contrast: { contrast: true },
	monospace: { monospace: true },
	variantSmall: { variant: 'small' },
	variantLarge: { variant: 'large' },
	leading: { hasLeadingVisual: true, inner: ['Q', 'input'] },
	trailing: { hasTrailingVisual: true, inner: ['input', 'Q'] },
	trailingAction: { hasTrailingAction: true, isInputFocused: true, inner: ['input', 'Q'] },
	largeBoth: {
		size: 'large',
		hasLeadingVisual: true,
		hasTrailingVisual: true,
		inner: ['Q', 'input', 'R']
	},
	widths: { width: 300, minWidth: '10em', maxWidth: 400, class: 'mine', id: 'w' },
	styled: { width: 300, style: 'width: 200px; color: red' },
	textarea: { base: true, block: true, inner: ['textarea'] }
};

// Primer's markup with its CSS modules' hashed class names as this port names them.
export function asPorted(markup: string) {
	return withStyleSettled(markup)
		.replace(/prc-[A-Za-z]+-([A-Za-z]+)-[\w-]{5}(?=[ "])/g, '$1')
		.replace(/\/>/g, '>');
}

// The port's markup without Svelte's comments and scoping classes.
export function asDrawn(markup: string) {
	return withStyleSettled(withoutComments(markup))
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '')
		.replace(/\/>/g, '>');
}

// Each style attribute as the declarations it comes to, the last of each property winning, in
// the order each property first appears: React writes a style object, and the port joins strings.
function withStyleSettled(markup: string) {
	return markup.replace(/ style="([^"]*)"/g, (_, style: string) => {
		const settled = new Map<string, string>();
		for (const declaration of style.split(';')) {
			const colon = declaration.indexOf(':');
			if (colon < 0) continue;
			settled.set(declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim());
		}
		return ` style="${[...settled].map(([property, value]) => `${property}:${value}`).join(';')}"`;
	});
}
