<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Overlay in
	packages/react/src/ActionMenu/ActionMenu.tsx, what packages/react/src/hooks/useMenuInitialFocus.ts does,
	and ActionMenu.module.css, in github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, by which other components find it among their children.

	It departs from Primer in that:
	- in right-to-left text, a submenu is on the left of its item. Primer's is on the right there too
	  (primer/react issue 9376).
	- Page Up and Page Down go to its first and its last item, as Primer's documentation says. In Primer's
	  they do nothing (issue 9383).
	- the focus starts at its first item where it covers a narrow screen too, and at its last one only where
	  the up arrow has just opened it. In Primer's a click has it start at the close button there (issue
	  9384), and it goes to the last item each time the app opens it once the up arrow has (issue 9378).
	- a submenu that closes on its own gives the focus back to its item where it has a returnFocusRef too.
	  Primer's goes to the first item of the menu around it (issue 9664).
	- its ref is a bindable prop. Primer's has none, and will with its pull request 9140.
	- its class is ActionMenuContainer, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	What an ActionMenu shows while it is open, for an ActionList with its items.
-->
<script lang="ts">
	import { FocusKeys } from '@primer/behaviors';
	import { MediaQuery } from 'svelte/reactivity';
	import { setActionListContainerContext } from '../ActionList/ActionListContext.svelte.js';
	import AnchoredOverlay from '../AnchoredOverlay/AnchoredOverlay.svelte';
	import { getDialogContext } from '../Dialog/DialogContext.js';
	import { menuOf, type ActionMenuCloseGesture } from './ActionMenuContext.js';
	import { isRtl, itemAt, startMenuKeys } from './menuKeys.js';
	import type { ActionMenuOverlayProps } from './types.js';

	let {
		align = 'start',
		side,
		variant,
		displayInViewport,
		onPositionChange,
		width,
		height,
		'aria-labelledby': labelledBy,
		returnFocusRef: givenReturnFocusRef,
		children,
		ref = $bindable(),
		...rest
	}: ActionMenuOverlayProps = $props();

	const menu = menuOf('ActionMenu.Overlay');
	const isInDialog = getDialogContext() !== undefined;

	// The width at which Overlay covers the screen.
	const narrow = new MediaQuery('(max-width: calc(48rem - 0.02px))');
	const isFullscreen = $derived(variant?.narrow === 'fullscreen' && narrow.current);

	// The anchor as it is once the menu opens. One with a tooltip for its name names the menu by it too.
	const anchor = $derived(menu.isOpen ? menu.anchor : undefined);
	const anchorName = $derived(anchor?.getAttribute('aria-labelledby') || anchor?.id);
	const submenuSide = $derived(anchor && isRtl(anchor) ? 'outside-left' : 'outside-right');

	setActionListContainerContext({
		container: 'ActionMenu',
		listRole: 'menu',
		selectionAttribute: 'aria-checked',
		get listLabelledBy() {
			return labelledBy || anchorName;
		},
		afterSelect: () => menu.close('item-select'),
		get enableFocusZone() {
			return isFullscreen;
		}
	});

	let container = $state.raw<HTMLElement>();

	function attach(drawn: HTMLElement) {
		container = drawn;
		const end = startMenuKeys(drawn, menu, () => isFullscreen);
		return () => {
			end();
			menu.startsAtEnd = false;
		};
	}

	const focusTrapSettings = {
		get initialFocusRef() {
			return container && itemAt(menu.startsAtEnd ? 'last' : 'first', container);
		}
	};
	const focusZoneSettings = $derived(
		isFullscreen
			? { disabled: true }
			: {
					bindKeys: FocusKeys.ArrowVertical | FocusKeys.HomeAndEnd | FocusKeys.PageUpDown,
					focusOutBehavior: 'wrap' as const
				}
	);
	// That of a submenu is for when the menus around it close along with it. They do so after it, and would
	// have the focus last. Otherwise it goes back to the item it opens from.
	const returnFocusRef = $derived(menu.submenuReturnFocusRef ?? givenReturnFocusRef);
	$effect(() => {
		if (menu.parent) menu.parent.submenuReturnFocusRef = menu.isOpen ? returnFocusRef : undefined;
	});

	const overlayProps = $derived({
		...rest,
		returnFocusRef: menu.isSubmenu ? undefined : returnFocusRef,
		'data-component': 'ActionMenu.Overlay'
	});
</script>

<AnchoredOverlay
	anchorRef={menu.anchor}
	bind:open={() => menu.isOpen, () => {}}
	onClose={(gesture: ActionMenuCloseGesture) => menu.close(gesture)}
	{align}
	side={side ?? (menu.isSubmenu ? submenuSide : 'outside-bottom')}
	{variant}
	displayInViewport={displayInViewport ?? isInDialog}
	{onPositionChange}
	{width}
	{height}
	{overlayProps}
	{focusTrapSettings}
	{focusZoneSettings}
	bind:ref
>
	<div
		class="ActionMenuContainer"
		data-variant={isFullscreen ? 'fullscreen' : 'anchored'}
		{...rest.overflow ? { [`data-overflow-${rest.overflow}`]: '' } : {}}
		{...rest.maxHeight ? { [`data-max-height-${rest.maxHeight}`]: '' } : {}}
		{@attach attach}
	>
		{@render children?.()}
	</div>
</AnchoredOverlay>

<style>
	.ActionMenuContainer {
		/* add default max height */
		max-height: 100vh;

		&:where([data-variant='fullscreen']) {
			padding-top: var(--base-size-36);
		}

		/* Overflow variants */
		&:where([data-overflow-auto]) {
			overflow: auto;
		}

		&:where([data-overflow-hidden]) {
			overflow: hidden;
		}

		&:where([data-overflow-scroll]) {
			overflow: scroll;
		}

		&:where([data-overflow-visible]) {
			overflow: visible;
		}

		/* Max-height size tokens (mirror Overlay sizes) */
		&:where([data-max-height-xsmall]) {
			max-height: min(192px, 100vh);

			@supports (height: 100dvh) {
				max-height: min(192px, 100dvh);
			}
		}

		&:where([data-max-height-small]) {
			max-height: min(256px, 100vh);

			@supports (height: 100dvh) {
				max-height: min(256px, 100dvh);
			}
		}

		&:where([data-max-height-medium]) {
			max-height: min(320px, 100vh);

			@supports (height: 100dvh) {
				max-height: min(320px, 100dvh);
			}
		}

		&:where([data-max-height-large]) {
			max-height: min(432px, 100vh);

			@supports (height: 100dvh) {
				max-height: min(432px, 100dvh);
			}
		}

		&:where([data-max-height-xlarge]) {
			max-height: min(600px, 100vh);

			@supports (height: 100dvh) {
				max-height: min(600px, 100dvh);
			}
		}

		&:where([data-max-height-fit-content]) {
			max-height: fit-content;
		}
	}
</style>
