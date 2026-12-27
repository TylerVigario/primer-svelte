// @primer/react 38.50.0's own tests of the types (packages/react/src/TooltipV2/__tests__/
// Tooltip.types.test.tsx), and tests of the port's, as calls of it and its parts, which svelte-check
// checks the way it checks one drawn in markup.
import type { ComponentInternals, Snippet } from 'svelte';
import { Tooltip } from './index.js';
import type {
	TooltipOpenChange,
	TooltipTriggerAttributes,
	TooltipTriggerRenderProps,
	TooltipTriggerState
} from './types.js';

declare const internal: ComponentInternals;
declare const children: Snippet;
declare const trigger: Snippet<[TooltipTriggerAttributes]>;
declare const render: Snippet<[TooltipTriggerRenderProps, TooltipTriggerState]>;
declare const link: HTMLAnchorElement;
declare const button: HTMLButtonElement;

const { Root, Trigger, Popup } = Tooltip;

export function acceptsPolymorphicParts() {
	return [
		Root(internal, {
			onOpenChange: (change: TooltipOpenChange) => {
				if (change.reason === 'escape') change.cancel();
				if (change.reason === 'light-dismiss' || change.reason === 'disabled') {
					// @ts-expect-error non-cancelable transitions do not provide cancel()
					change.cancel();
				}
			}
		}),
		Trigger(internal, { as: 'a', href: '#there', ref: link, children }),
		Popup(internal, { as: 'div', children })
	];
}

export function rejectsConflictingSubstitutionProps() {
	return [
		Trigger(internal, { render }),
		// @ts-expect-error Tooltip.Trigger cannot combine `as` and `render`
		Trigger(internal, { as: 'a', render })
	];
}

export function shouldNotAcceptWhatTheElementDoesNotTake() {
	return [
		// @ts-expect-error a button has no href
		Trigger(internal, { href: '#there' }),
		// @ts-expect-error it is a button
		Trigger(internal, { ref: link }),
		// @ts-expect-error it is a link
		Trigger(internal, { as: 'a', ref: button }),
		// @ts-expect-error there is no such element
		Popup(internal, { as: 'something' })
	];
}

export function shouldAskForItsTextAndItsTrigger() {
	return [
		Tooltip(internal, { text: 'More', children: trigger, ref: button }),
		// @ts-expect-error it has no text
		Tooltip(internal, { children: trigger }),
		// @ts-expect-error it has no trigger
		Tooltip(internal, { text: 'More' }),
		// @ts-expect-error there is no such direction
		Tooltip(internal, { text: 'More', children: trigger, direction: 'up' })
	];
}
