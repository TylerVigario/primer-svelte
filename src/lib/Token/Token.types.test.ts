// @primer/react 38.50.0's type tests (packages/react/src/Token/__tests__/Token.types.test.tsx), case by
// case but for IssueLabelToken's, as calls of the port's Token, which svelte-check checks the way it
// checks one drawn in markup.
import type { ComponentInternals, Snippet } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import CheckIcon from '../octicons/__generated__/CheckIcon.svelte';
import Token from './Token.svelte';

declare const internal: ComponentInternals;
declare const icon: Snippet;
declare const iconOfAToken: Snippet<[string]>;
declare const anchor: HTMLAnchorElement;
declare const button: HTMLButtonElement;
declare const span: HTMLSpanElement;

export function requiresAtLeastaTextProp() {
	// @ts-expect-error text is required
	return Token(internal, {});
}

export function shouldPassWithOnlyTextProp() {
	return Token(internal, { text: 'Token test' });
}

export function shouldNotAcceptSystemProps() {
	// @ts-expect-error system props should not be accepted
	return Token(internal, { text: 'Token test', backgroundColor: 'thistle' });
}

export function acceptsAsProps() {
	Token(internal, { as: 'button', text: 'Token test' });
	Token(internal, { as: 'a', text: 'Token test' });
	Token(internal, { as: 'span', text: 'Token test' });
}

export function acceptsOnRemoveProps() {
	return Token(internal, { text: 'Token test', onRemove: () => {} });
}

export function acceptsHideRemoveButtonProps() {
	return Token(internal, { text: 'Token test', hideRemoveButton: true });
}

export function acceptsIsSelectedProps() {
	return Token(internal, { text: 'Token test', isSelected: true });
}

export function acceptsIdProps() {
	Token(internal, { text: 'Token test', id: 'token-id' });
	Token(internal, { text: 'Token test', id: 1 });
}

export function acceptsSizeProps() {
	Token(internal, { text: 'Token test', size: 'small' });
	Token(internal, { text: 'Token test', size: 'medium' });
	Token(internal, { text: 'Token test', size: 'large' });
	Token(internal, { text: 'Token test', size: 'xlarge' });
}

export function acceptsHrefProps() {
	return Token(internal, { text: 'Token test', as: 'a', href: 'https://github.com' });
}

export function acceptsLeadingVisualProps() {
	return Token(internal, { text: 'Token test', leadingVisual: icon });
}

export function acceptsTrailingVisualProps() {
	return Token(internal, {
		text: 'Token test',
		// @ts-expect-error unUsedPropsThatAreTotallyDefinitelyNotAllowed is not a valid prop
		unUsedPropsThatAreTotallyDefinitelyNotAllowed: CheckIcon
	});
}

export function allowsOnResizeProps() {
	return Token(internal, { text: 'Token test', onresize: () => {}, onresizecapture: () => {} });
}

export function hasReasonableEventsForTargets() {
	const handleButtonClick: MouseEventHandler<HTMLButtonElement> = () => {};
	const handleAnchorClick: MouseEventHandler<HTMLAnchorElement> = () => {};
	const handleSpanClick: MouseEventHandler<HTMLSpanElement> = () => {};
	Token(internal, { text: 'Token test', as: 'button', onclick: handleButtonClick });
	Token(internal, { text: 'Token test', as: 'a', onclick: handleAnchorClick });
	Token(internal, { text: 'Token test', as: 'span', onclick: handleSpanClick });
}

export function acceptsASubsetOfDomProps() {
	Token(internal, { text: 'Token test', class: 'token-class' });
	Token(internal, { text: 'Token test', style: 'color: red' });
	Token(internal, { text: 'Token test', title: 'token-title' });
	Token(internal, { text: 'Token test', tabindex: 0 });
	Token(internal, { text: 'Token test', role: 'button' });
	Token(internal, { text: 'Token test', 'aria-label': 'Test label' });
}

// Beyond Primer's tests.

export function shouldNotAcceptAnotherElement() {
	// @ts-expect-error a token is a span, an a or a button
	return Token(internal, { text: 'Token test', as: 'div' });
}

export function shouldNotAcceptAnAnchorsPropsOnASpan() {
	// @ts-expect-error a span takes no href
	return Token(internal, { text: 'Token test', href: '/' });
}

export function shouldNotAcceptAWrongTargetsEvent() {
	const handleButtonClick: MouseEventHandler<HTMLButtonElement> = () => {};
	// @ts-expect-error an a is not a button
	return Token(internal, { text: 'Token test', as: 'a', onclick: handleButtonClick });
}

export function shouldNotAcceptALeadingVisualThatIsNoSnippetOrTakesParameters() {
	// @ts-expect-error a component is drawn in a snippet
	Token(internal, { text: 'Token test', leadingVisual: CheckIcon });
	// @ts-expect-error a leading visual is given nothing
	return Token(internal, { text: 'Token test', leadingVisual: iconOfAToken });
}

// A link or a button with a remove button is drawn in a span, which is then what its ref gives.
export function acceptsTheRefOfItsElementOrOfTheSpanAroundIt() {
	Token(internal, { text: 'Token test', ref: span });
	Token(internal, { text: 'Token test', as: 'a', ref: anchor });
	Token(internal, { text: 'Token test', as: 'a', ref: span });
	Token(internal, { text: 'Token test', as: 'button', ref: button });
}
