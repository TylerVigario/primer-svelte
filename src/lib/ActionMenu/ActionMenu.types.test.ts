// Not run: svelte-check reads it. Primer's own type tests (packages/react/src/ActionMenu/
// ActionMenu.types.test.tsx in @primer/react 38.50.0), and those of what the port adds.
import type { ComponentInternals, Snippet } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import { ActionMenu } from './index.js';
import type { ActionMenuAnchorAttributes } from './types.js';

declare const internal: ComponentInternals;
declare const words: Snippet;
declare const anchored: Snippet<[anchor: ActionMenuAnchorAttributes]>;
declare const clickedButton: MouseEventHandler<HTMLButtonElement>;

export function shouldAcceptAButtonsProps() {
	return [
		ActionMenu.Button(internal, {}),
		ActionMenu.Button(internal, { children: words }),
		ActionMenu.Button(internal, { children: words, size: 'small', onclick: clickedButton }),
		// @ts-expect-error size must be one of the valid values
		ActionMenu.Button(internal, { children: words, size: 'some-unknownsize' })
	];
}

export function shouldAcceptAnOverlaysProps() {
	return [
		ActionMenu.Overlay(internal, { children: words, preventFocusOnClose: true }),
		ActionMenu.Overlay(internal, { side: 'inside-top', align: 'end', width: 'medium' }),
		ActionMenu.Overlay(internal, { variant: { narrow: 'fullscreen' } }),
		// @ts-expect-error preventFocusOnClose must be a boolean
		ActionMenu.Overlay(internal, { children: words, preventFocusOnClose: 'true' }),
		// @ts-expect-error it is a div
		ActionMenu.Overlay(internal, { as: 'section' })
	];
}

export function shouldHandItsAnchorItsAttributes() {
	return [
		ActionMenu.Anchor(internal, { children: anchored, id: 'more' }),
		// @ts-expect-error it has nothing to draw
		ActionMenu.Anchor(internal, {})
	];
}

export function shouldTellWhetherItIsOpen() {
	return ActionMenu(internal, { open: true, onOpenChange: (open: boolean) => open });
}
