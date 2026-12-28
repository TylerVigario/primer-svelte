// @primer/react 38.50.0's type tests of Button, IconButton and LinkButton
// (packages/react/src/Button/__tests__/Button.types.test.tsx), as calls of the port's, which svelte-check
// checks the way it checks one drawn in markup. Those of a component as `as` are left out, as it is.
import type { ComponentInternals, Snippet } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import type { TooltipTriggerAttributes } from '../Tooltip/types.js';
import SearchIcon from '../octicons/__generated__/SearchIcon.svelte';
import Button from './Button.svelte';
import IconButton from './IconButton.svelte';
import LinkButton from './LinkButton.svelte';

declare const internal: ComponentInternals;
declare const icon: Snippet;
declare const iconOfAButton: Snippet<[string]>;
declare const words: Snippet;
declare const trigger: TooltipTriggerAttributes;
declare const anchor: HTMLAnchorElement;
declare const button: HTMLButtonElement;
declare const clickedAnchor: MouseEventHandler<HTMLAnchorElement>;
declare const clickedButton: MouseEventHandler<HTMLButtonElement>;

export function shouldAcceptOnlyAChildProp() {
	return Button(internal, { children: words });
}

export function shouldAcceptKnownButtonPropsAndDomProps() {
	return Button(internal, {
		ref: button,
		leadingVisual: icon,
		trailingVisual: icon,
		trailingAction: icon,
		size: 'medium',
		variant: 'primary',
		disabled: true,
		'aria-label': 'Test label',
		type: 'submit',
		formaction: '/save',
		onclick: clickedButton,
		children: words
	});
}

export function shouldNotAcceptOutlandishProps() {
	// @ts-expect-error system props should not be accepted
	return Button(internal, { anOutlandshPropThatShouldNotBeAllowedOnA: 'Button' });
}

export function supportsNoChildren() {
	return Button(internal, {});
}

export function linkButtonAcceptsAllAnchorAttributes() {
	return LinkButton(internal, {
		href: '/code',
		target: '_blank',
		rel: 'noopener',
		download: 'file.txt',
		title: 'Code',
		class: 'link',
		variant: 'primary',
		children: words
	});
}

export function linkButtonTypesItsEventsFromItsElement() {
	LinkButton(internal, { onclick: clickedAnchor });
	// @ts-expect-error an a is not a button
	LinkButton(internal, { onclick: clickedButton });
	return LinkButton(internal, { as: 'button', onclick: clickedButton });
}

export function linkButtonTypesRefsFromAs() {
	LinkButton(internal, { ref: anchor });
	LinkButton(internal, { as: 'button', ref: button });
	// @ts-expect-error the default element is an anchor
	return LinkButton(internal, { ref: button });
}

// Beyond Primer's tests.

export function shouldNotAcceptAVisualThatIsNoSnippetOrTakesParameters() {
	// @ts-expect-error a component is drawn in a snippet
	Button(internal, { leadingVisual: SearchIcon });
	// @ts-expect-error a visual is given nothing
	return Button(internal, { leadingVisual: iconOfAButton });
}

export function shouldNotAcceptWhatPrimerHasNot() {
	// @ts-expect-error a button has no such variant
	Button(internal, { variant: 'outline' });
	// @ts-expect-error a button has no such size
	Button(internal, { size: 'xlarge' });
	// @ts-expect-error a dot on the icon is an IconButton's
	return Button(internal, { notificationIndicator: 'icon' });
}

export function takesTheAttributesOfItsElement() {
	Button(internal, { as: 'a', href: '/' });
	// @ts-expect-error a button takes no href
	return Button(internal, { href: '/' });
}

export function iconButtonNeedsAnIconAndAName() {
	IconButton(internal, { icon, 'aria-label': 'Stop icon' });
	IconButton(internal, { icon, 'aria-labelledby': 'stop-label' });
	// @ts-expect-error a name is needed
	IconButton(internal, { icon });
	// Primer's refuses both. The port's Tooltip hands its trigger the second.
	IconButton(internal, { icon, 'aria-label': 'Stop icon', ...trigger });
	// @ts-expect-error an icon is needed
	return IconButton(internal, { 'aria-label': 'Stop icon' });
}

export function iconButtonTakesASnippetForAnIcon() {
	// @ts-expect-error a component goes in a snippet
	return IconButton(internal, { icon: SearchIcon, 'aria-label': 'Search' });
}

export function iconButtonAcceptsSizeVariantAndWhatItsTooltipHas() {
	IconButton(internal, { icon, 'aria-label': 'Stop icon', size: 'small', variant: 'danger' });
	IconButton(internal, {
		icon,
		'aria-label': 'Stop icon',
		description: 'Stops it',
		tooltipDirection: 'ne',
		keybindingHint: ['Mod+S', 'x'],
		notificationIndicator: 'icon',
		type: 'submit',
		onclick: clickedButton,
		ref: button
	});
	// @ts-expect-error it has no leading visual for a dot to be on
	IconButton(internal, { icon, 'aria-label': 'Stop', notificationIndicator: 'leadingVisual' });
	// @ts-expect-error it has nothing beside its icon
	return IconButton(internal, { icon, 'aria-label': 'Stop', leadingVisual: icon });
}

export function iconButtonAcceptsTheAttributesOfALink() {
	IconButton(internal, { as: 'a', href: '/', icon, 'aria-label': 'Home', ref: anchor });
	// @ts-expect-error a button has no href
	return IconButton(internal, { href: '/', icon, 'aria-label': 'Home' });
}

export function onlyAnIconButtonHasADotOnItsIcon() {
	// @ts-expect-error a Button has no icon of its own
	return Button(internal, { notificationIndicator: 'icon', children: words });
}
