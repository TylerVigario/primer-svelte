<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/UnderlineNav/UnderlineNav.tsx and UnderlineNav.module.css, and UnderlineWrapper and
	UnderlineItemList in packages/react/src/internal/components/UnderlineTabbedInterface.tsx, with their rules in
	UnderlineTabbedInterface.module.css, in github.com/primer/react.

	It leaves out:
	- a component as `as`. Svelte draws an element by its name.
	- the placeholder in its menu before its items are known, as they are once it can be opened.

	It departs from Primer in that:
	- as the item that has the focus goes into the menu, the button that opens the menu has the focus, and as
	  that goes, the last item. As an item leaves the menu while it is open, the first one there has the focus.
	  Primer's loses the focus (primer/react issue 9569).
	- the line beside the current item in the menu is on the side its text starts at. Primer's is on the left
	  in right-to-left text too (issue 9572). In forced colors, such as a Windows contrast theme, it has the
	  color of the line below a current item. Primer's has that of the background (issue 9573).
	- an item whose `aria-current` is "false" isn't marked as the current one in the menu (issue 9571).
	- while counters are loading, the items in the menu that have none show none (issue 9570).
	- an item in the menu doesn't repeat the id that it has in the row (issue 9574).
	- in Safari, the menu's button goes as items are removed and the others have room. Primer's can
	  stay there, with nothing in its menu, until something else on the page is drawn again
	  (issue 9576).
	- in Safari, the row doesn't scroll to an item that gets the focus just as the row has no more room for it.
	- the space after the arrow of the menu's button is the same in right-to-left text.
	- there can be only one current item among the ones that components of the app's draw too. Primer's looks
	  only at its own children.
	- it passes its attributes on, such as the data-sveltekit-* ones, which are for all links in it.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	Links to the views of one thing, in a row, with a line below the current one. The ones there is no room for
	are in a menu at its end.

	```svelte
	<UnderlineNav aria-label="Product">
		<UnderlineNav.Item href="/products/1" aria-current="page">Details</UnderlineNav.Item>
		<UnderlineNav.Item href="/products/1/orders" counter={12}>Orders</UnderlineNav.Item>
	</UnderlineNav>
	```
-->
<script lang="ts">
	import { iterateFocusableElements } from '@primer/behaviors/utils';
	import { tick, untrack } from 'svelte';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import { ActionList } from '../ActionList/index.js';
	import { ActionMenu } from '../ActionMenu/index.js';
	import CounterLabel from '../CounterLabel/CounterLabel.svelte';
	import { useClippedItems } from '../internal/hooks/useClippedItems.svelte.js';
	import { invariant } from '../internal/utils/invariant.js';
	import type { UnderlineNavProps } from './types.js';
	import { setUnderlineNavContext, type UnderlineNavEntry } from './UnderlineNavContext.js';
	import UnderlineNavLoadingCounter from './UnderlineNavLoadingCounter.svelte';

	let {
		as = 'nav',
		'aria-label': ariaLabel,
		loadingCounters = false,
		variant = 'inset',
		class: className,
		children,
		hideIconsBreakpoint = 'medium',
		ref = $bindable(),
		...rest
	}: UnderlineNavProps = $props();

	let isMenuOpen = $state(false);
	let moreButton = $state.raw<HTMLButtonElement | null>();

	let menu = $state.raw<HTMLDivElement | null>();
	let list = $state.raw<HTMLElement>();

	const items = useClippedItems<UnderlineNavEntry>();
	const isOverflowing = $derived(items.clipped.length > 0);
	const isCurrentInMenu = $derived(items.clipped.some(([, item]) => item.isCurrent));

	setUnderlineNavContext({
		get loadingCounters() {
			return loadingCounters;
		},
		items
	});

	/** Keeps the focus as what has it is about to go: an item of the row or the menu, or the menu's button. */
	$effect.pre(() => {
		const { activeElement } = document;
		const isIn = (element: Element | null | undefined) => element?.contains(activeElement);

		// To avoid an empty menu, as the window is resized or items are removed.
		if (!isOverflowing) isMenuOpen = false;

		if (items.clipped.some(([item]) => isIn(item))) {
			void tick().then(() => moreButton?.focus());
		} else if (untrack(() => isIn(moreButton) || isIn(menu))) {
			void tick().then(() => {
				if (!isOverflowing) focusEnd(list, 'last');
				else if (!menu?.contains(document.activeElement)) focusEnd(menu, 'first');
			});
		}
	});

	function focusEnd(container: HTMLElement | null | undefined, end: 'first' | 'last') {
		const links = container ? [...iterateFocusableElements(container)] : [];
		links.at(end === 'first' ? 0 : -1)?.focus();
	}

	$effect(() => {
		const current = [...items.all.values()].filter((item) => item.isCurrent);
		invariant(current.length <= 1, 'Only one current element is allowed');
		invariant(
			ariaLabel,
			'Use the `aria-label` prop to provide an accessible label for assistive technology'
		);
	});
</script>

{#if ariaLabel}<VisuallyHidden as="h2">{ariaLabel} navigation</VisuallyHidden>{/if}

<svelte:element
	this={as}
	bind:this={ref}
	{...rest}
	aria-label={ariaLabel}
	class={[className, 'UnderlineWrapper']}
	data-variant={variant}
	data-overflow-mode="wrap"
	data-hide-icons-breakpoint={hideIconsBreakpoint ?? undefined}
	data-has-overflow={isOverflowing ? 'true' : undefined}
	{@attach items.follow}
>
	<!-- eslint-disable-next-line svelte/no-redundant-roles -- Safari has no list where there are no markers. -->
	<ul bind:this={list} role="list" class="ItemsList UnderlineItemList">
		<!-- Empty first element allows real first item to wrap out of view on tiny screens -->
		<li role="presentation" aria-hidden="true" class="WrapSpacer"></li>
		{@render children?.()}
	</ul>

	<div class="MoreButtonContainer">
		<div class="MoreButtonDivider"></div>

		<ActionMenu bind:open={isMenuOpen}>
			<ActionMenu.Button
				class="MoreButton"
				variant="invisible"
				data-component="overflow-menu-button"
				data-current={isCurrentInMenu ? 'true' : undefined}
				aria-label={isCurrentInMenu ? 'More items, including current item' : undefined}
				bind:ref={moreButton}
			>
				<span>More<VisuallyHidden>&nbsp;items</VisuallyHidden></span>
			</ActionMenu.Button>

			<ActionMenu.Overlay bind:ref={menu}>
				<ActionList>
					{#each items.clipped as [element, item] (element)}
						<ActionList.LinkItem
							as={item.element as 'a'}
							{...item.attributes}
							class="OverflowMenuItem"
							trailingVisual={item.counter == null ? undefined : counter}
						>
							<span class="OverflowMenuItemLabel">{@render item.children?.()}</span>
						</ActionList.LinkItem>
						{#snippet counter()}
							<ActionList.TrailingVisual>
								{#if loadingCounters}
									<UnderlineNavLoadingCounter />
								{:else}
									<span data-component="counter"><CounterLabel>{item.counter}</CounterLabel></span>
								{/if}
							</ActionList.TrailingVisual>
						{/snippet}
					{/each}
				</ActionList>
			</ActionMenu.Overlay>
		</ActionMenu>
	</div>
</svelte:element>

<style>
	.UnderlineWrapper {
		display: flex;
		padding-inline: var(--stack-padding-normal);
		justify-content: flex-start;
		align-items: flex-start;

		/* make space for the underline */
		min-height: var(--control-xlarge-size);

		/* using a box-shadow instead of a border to accommodate 'overflow-y: hidden' on UnderlinePanels */
		box-shadow: inset 0 -1px var(--borderColor-muted);

		/* Progressive enhancement: Detect overflow using scroll-based animations.
		The idiomatic way would be a scroll-state container query but browser support
		is slightly better for animations. */
		animation: detect-overflow linear;
		animation-timeline: scroll(self block);
		container-type: inline-size;

		--UnderlineNav_moreButton-display: none;

		&[data-variant='flush'] {
			padding-inline: unset;
		}

		&[data-overflow-mode='wrap'] {
			/* Wrap items onto hidden next lines */
			overflow: hidden;
			max-height: var(--control-xlarge-size);

			/* Pin the vertical box model so external box-sizing/border/padding overrides can't change the height budget and incorrectly trigger the overflow "more" menu */
			box-sizing: border-box !important;
			border: 0 !important;
			padding-block: var(--base-size-8) 0 !important;

			.UnderlineItemList {
				flex-grow: 1;
				flex-wrap: wrap;
				overflow: hidden;
			}
		}

		&[data-has-overflow='true'] {
			--UnderlineNav_moreButton-display: flex;

			/* Starts it again once nothing overflows, which Safari doesn't notice by itself as items are removed */
			animation-name: none;
		}
	}

	/* Set overflow button visibility with pure CSS to avoid a layout shift on hydration */
	@keyframes detect-overflow {
		0%,
		100% {
			--UnderlineNav_moreButton-display: flex;
		}
	}

	.UnderlineWrapper[data-hide-icons-breakpoint='xsmall'] {
		@container (width < 20rem) {
			.ItemsList :global([data-component='icon']) {
				display: none;
			}
		}
	}

	.UnderlineWrapper[data-hide-icons-breakpoint='small'] {
		@container (width < 34rem) {
			.ItemsList :global([data-component='icon']) {
				display: none;
			}
		}
	}

	.UnderlineWrapper[data-hide-icons-breakpoint='medium'] {
		@container (width < 48rem) {
			.ItemsList :global([data-component='icon']) {
				display: none;
			}
		}
	}

	.UnderlineWrapper[data-hide-icons-breakpoint='large'] {
		@container (width < 63.25rem) {
			.ItemsList :global([data-component='icon']) {
				display: none;
			}
		}
	}

	.UnderlineWrapper[data-hide-icons-breakpoint='xlarge'] {
		@container (width < 80rem) {
			.ItemsList :global([data-component='icon']) {
				display: none;
			}
		}
	}

	.UnderlineWrapper[data-hide-icons-breakpoint='xxlarge'] {
		@container (width < 87.5rem) {
			.ItemsList :global([data-component='icon']) {
				display: none;
			}
		}
	}

	.UnderlineItemList {
		position: relative;
		display: flex;
		padding: 0;
		margin: 0;
		white-space: nowrap;
		list-style: none;
		align-items: center;
		gap: var(--stack-gap-condensed);

		/* Isolate the ResizeObserver-driven item swapping (UnderlineNav overflow menu / UnderlinePanels)
		so it can't invalidate ancestor layout. Safe because UnderlineNav's overflow menu is rendered via ActionMenu.Overlay
		(portal by default), and layout containment does not clip. */
		contain: layout;
	}

	.WrapSpacer {
		/* Cancel out the flex gap so the first real item has no leading gap */
		margin-inline-end: calc(-1 * var(--stack-gap-condensed));
	}

	.MoreButtonContainer {
		display: var(--UnderlineNav_moreButton-display, flex);
		align-items: center;
	}

	.MoreButtonDivider {
		display: inline-block;
		border-left: var(--borderWidth-thin) solid var(--borderColor-muted);
		width: 0;
		margin-inline: var(--base-size-4);
		height: var(--base-size-24);
	}

	:global(.OverflowMenuItem [aria-current]:not([aria-current='false'])) {
		position: relative;

		.OverflowMenuItemLabel {
			font-weight: var(--base-text-weight-semibold);
		}

		&::after {
			content: '';
			width: var(--base-size-2);
			position: absolute;
			inset-block: var(--base-size-2);
			inset-inline: 0 auto;
			background: var(--underlineNav-borderColor-active);

			@media (forced-colors: active) {
				background: LinkText;
			}
		}
	}

	.MoreButtonContainer :global(.MoreButton) {
		margin: 0; /* reset Safari extra margin */
		font-weight: var(--base-text-weight-normal);
		position: relative;

		/* When the current item has overflowed into the menu, style the overflow
		anchor so it looks like the current item (semibold text + active underline). */
		&:global([data-current='true']) {
			font-weight: var(--base-text-weight-semibold);

			&::after {
				position: absolute;
				inset: auto 0 0;
				/* Pull down same amount as the item-level decoration, plus the border width of the button */
				margin-bottom: calc(-1 * (var(--base-size-8) + var(--borderWidth-thin)));
				height: 2px;
				pointer-events: none;
				content: '';
				background-color: var(
					--underlineNav-borderColor-active,
					var(--color-primer-border-active, #fd8c73)
				);

				@media (forced-colors: active) {
					/* Support for Windows Forced Color Mode https://learn.microsoft.com/en-us/fluent-ui/web-components/design-system/high-contrast */
					background-color: LinkText;
				}
			}
		}
	}
</style>
