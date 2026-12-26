// Test helpers, outside the package: what Primer draws for a Token, and how to compare it with what
// the port draws.
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `tokens`, without the paths of its icons, which octicons' own tests compare.
export const primerMarkup = {
	plain:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="plain" data-is-remove-btn="false" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">plain</span></span>',
	link: '<a class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="true" data-size="medium" text="link" data-is-remove-btn="false" href="#x" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">link</span></a>',
	button:
		'<button class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="true" data-size="medium" text="button" data-is-remove-btn="false" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">button</span></button>',
	spanClick:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="true" data-size="medium" text="spanClick" data-is-remove-btn="false" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">spanClick</span></span>',
	selected:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="selected" data-is-selected="true" data-is-remove-btn="false" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">selected</span></span>',
	visual:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="visual" data-is-remove-btn="false" style="border-width:1px"><div class="prc-Token-LeadingVisualContainer-z-WxM"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-git-branch" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></div><span class="prc-Token-TokenTextContainer-cOUaD">visual</span></span>',
	visualSmall:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="small" text="visualSmall" data-is-remove-btn="false" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">visualSmall</span></span>',
	visualLarge:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="large" text="visualLarge" data-is-remove-btn="false" style="border-width:1px"><div class="prc-Token-LeadingVisualContainer-z-WxM prc-Token-LargeLeadingVisual-foRMf"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-git-branch" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></div><span class="prc-Token-TokenTextContainer-cOUaD">visualLarge</span></span>',
	remove:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="remove" data-is-remove-btn="true" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">remove<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></span><button aria-hidden="false" aria-label="Remove token" data-size="medium" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)" type="button"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></button></span>',
	linkRemove:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="linkRemove" data-is-remove-btn="true" style="border-width:1px"><a class="prc-Token-TokenTextContainer-cOUaD" href="#x">linkRemove<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></a><span aria-hidden="true" tabindex="-1" data-size="medium" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></span></span>',
	buttonRemove:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="buttonRemove" data-is-remove-btn="true" style="border-width:1px"><button class="prc-Token-TokenTextContainer-cOUaD">buttonRemove<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></button><span aria-hidden="true" tabindex="-1" data-size="medium" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></span></span>',
	tabRemove:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="true" data-size="medium" text="tabRemove" data-is-remove-btn="true" tabindex="0" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">tabRemove<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></span><span aria-hidden="true" tabindex="-1" data-size="medium" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></span></span>',
	hidden:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="hidden" data-is-remove-btn="false" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">hidden<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></span></span>',
	disabledButton:
		'<button class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="disabledButton" data-is-remove-btn="true" disabled="" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">disabledButton<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></span><button aria-hidden="false" aria-label="Remove token" data-size="medium" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)" type="button"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></button></button>',
	disabledLink:
		'<a class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="disabledLink" data-is-remove-btn="true" href="#x" disabled="" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">disabledLink<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></span><button aria-hidden="false" aria-label="Remove token" data-size="medium" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)" type="button"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></button></a>',
	disabledSpan:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="disabledSpan" data-is-remove-btn="true" disabled="" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">disabledSpan<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></span><button aria-hidden="false" aria-label="Remove token" data-size="medium" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)" type="button"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></button></span>',
	small:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="small" text="small" data-is-remove-btn="true" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">small<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></span><button aria-hidden="false" aria-label="Remove token" data-size="small" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)" type="button"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></button></span>',
	large:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="large" text="large" data-is-remove-btn="true" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">large<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></span><button aria-hidden="false" aria-label="Remove token" data-size="large" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)" type="button"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></button></span>',
	xlarge:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="xlarge" text="xlarge" data-is-remove-btn="true" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">xlarge<span class="prc-src-InternalVisuallyHidden-2YaI6"> (press backspace or delete to remove)</span></span><button aria-hidden="false" aria-label="Remove token" data-size="xlarge" class="prc-Token-TokenButton-L3DuN" style="transform:translate(1px, -1px)" type="button"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></button></span>',
	node: '<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="[object Object]" data-is-remove-btn="false" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD"><b>node</b></span></span>',
	numberId:
		'<span class="prc-Token-TokenBase-te5-F prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" id="7" text="numberId" data-is-remove-btn="false" style="border-width:1px"><span class="prc-Token-TokenTextContainer-cOUaD">numberId</span></span>',
	custom:
		'<span class="prc-Token-TokenBase-te5-F mine prc-Token-Token-A5-r7" data-cursor-is-interactive="false" data-size="medium" text="custom" data-is-remove-btn="false" title="t" data-component="Mine" style="border-width:1px;color:red"><span class="prc-Token-TokenTextContainer-cOUaD">custom</span></span>'
};

// A case: the Token's props, `visual`, whether it has an icon before its text, and `node`, whether
// its text is a <b> rather than a string.
export type TokenCase = {
	token: Record<string, unknown> & { text: string };
	visual?: boolean;
	node?: boolean;
};

const onRemove = () => {};
const onclick = () => {};

export const tokens: Record<keyof typeof primerMarkup, TokenCase> = {
	plain: { token: { text: 'plain' } },
	link: { token: { text: 'link', as: 'a', href: '#x' } },
	button: { token: { text: 'button', as: 'button', onclick } },
	spanClick: { token: { text: 'spanClick', onclick } },
	selected: { token: { text: 'selected', isSelected: true } },
	visual: { token: { text: 'visual' }, visual: true },
	visualSmall: { token: { text: 'visualSmall', size: 'small' }, visual: true },
	visualLarge: { token: { text: 'visualLarge', size: 'large' }, visual: true },
	remove: { token: { text: 'remove', onRemove } },
	linkRemove: { token: { text: 'linkRemove', as: 'a', href: '#x', onRemove } },
	buttonRemove: { token: { text: 'buttonRemove', as: 'button', onclick, onRemove } },
	tabRemove: { token: { text: 'tabRemove', tabindex: 0, onRemove } },
	hidden: { token: { text: 'hidden', onRemove, hideRemoveButton: true } },
	disabledButton: { token: { text: 'disabledButton', as: 'button', disabled: true, onRemove } },
	disabledLink: { token: { text: 'disabledLink', as: 'a', href: '#x', disabled: true, onRemove } },
	disabledSpan: { token: { text: 'disabledSpan', disabled: true, onRemove } },
	small: { token: { text: 'small', size: 'small', onRemove } },
	large: { token: { text: 'large', size: 'large', onRemove } },
	xlarge: { token: { text: 'xlarge', size: 'xlarge', onRemove } },
	node: { token: { text: 'node' }, node: true },
	numberId: { token: { text: 'numberId', id: 7 } },
	custom: {
		token: {
			text: 'custom',
			class: 'mine',
			style: 'color: red;',
			title: 't',
			'data-component': 'Mine'
		}
	}
};

const interactive = new Set([
	'link',
	'button',
	'spanClick',
	'linkRemove',
	'buttonRemove',
	'tabRemove'
]);

// Primer's markup with its CSS modules' hashed class names as this port names them, and with what
// the port departs from in every token, and in the token of the case `name`.
export function asPorted(name: keyof typeof primerMarkup) {
	let markup = primerMarkup[name]
		.replace(/prc-src-(InternalVisuallyHidden)-[\w-]{5}(?=[ "])/g, '$1')
		.replace(/prc-Token-([A-Za-z]+)-[\w-]{5}(?=[ "])/g, '$1')
		.replaceAll('style="vertical-align:text-bottom"', 'data-vertical-align="text-bottom"')
		.replace(/ text="[^"]*"/, '')
		.replace('style="border-width:1px;color:red"', 'style="color: red;"')
		.replace(' style="border-width:1px"', '')
		.replace(' style="transform:translate(1px, -1px)"', '')
		.replace(' data-size', ` data-interactive="${interactive.has(name)}" data-size`)
		.replace(/<div( class="LeadingVisualContainer.*?)<\/div>/, '<span$1</span>');
	// The remove button beside a link or a button is a button, named for the token.
	if (name === 'linkRemove' || name === 'buttonRemove')
		markup = markup.replace(
			/<span aria-hidden="true" tabindex="-1"(.*)<\/span><\/span>$/,
			`<button aria-hidden="false" aria-label="Remove ${name}" type="button"$1</button></span>`
		);
	// A disabled token can't be removed.
	if (name.startsWith('disabled'))
		markup = markup
			.replace(/<span class="InternalVisuallyHidden.*?<\/span>/, '')
			.replace(/<button aria-hidden="false".*?<\/button>/, '')
			.replace('data-is-remove-btn="true"', 'data-is-remove-btn="false"');
	return markup;
}

// The port's markup without Svelte's comments and scoping classes, or the paths of its icons.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replace(/<path[^>]*>(<\/path>)?/g, '')
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=[ "])/g, '')
		.replace(/>\s+</g, '><')
		.trim();
}
