<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ActionBar in
	packages/react/src/ActionBar/ActionBar.tsx, and ActionBar.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer in that:
	- as the button that has the focus goes into the menu, the one that opens the menu has the focus, and as that
	  goes, the last button. As an item leaves the menu while it is open, the first one there has the focus.
	  Primer's loses the focus (primer/react issue 9658).
	- its menu closes as there is nothing left in it. Primer's stays open, empty, in the corner of the page
	  (issue 9659).
	- the menu has its items in their order in the bar after they have changed places too (issue 9655).
	- in Safari, the menu's button goes as items are removed and the others have room. Primer's can stay there
	  until something else on the page is drawn again (issue 9662).
	- the arrow keys go on from where the focus is after the page has drawn the buttons again. In Primer's they can
	  stick (issue 9660).
	- the left and right arrow keys follow the direction of the text. Primer's go the other way in right-to-left
	  text (issue 9349).
	- it takes any attribute, and has a ref. Primer's drops all but its class.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A row of buttons for what is beside it, such as a text field. They are one tab stop, and the arrow keys go
	from one to the next. The ones there is no room for are in a menu at its end.

	```svelte
	<ActionBar aria-label="Formatting">
		<ActionBar.IconButton aria-label="Bold" onclick={bold}>
			{#snippet icon()}<BoldIcon />{/snippet}
		</ActionBar.IconButton>
		<ActionBar.Divider />
		<ActionBar.Button onclick={preview}>Preview</ActionBar.Button>
	</ActionBar>
	```
-->
<script lang="ts">
	import { FocusKeys } from '@primer/behaviors';
	import type { Snippet } from 'svelte';
	import { ActionList } from '../ActionList/index.js';
	import { ActionMenu } from '../ActionMenu/index.js';
	import IconButton from '../Button/IconButton.svelte';
	import { useClippedItems } from '../internal/hooks/useClippedItems.svelte.js';
	import { useOverflowFocus } from '../internal/hooks/useOverflowFocus.svelte.js';
	import { startFocusZone } from '../internal/utils/focusZone.js';
	import { KebabHorizontalIcon } from '../octicons/index.js';
	import { setActionBarContext } from './ActionBarContext.js';
	import type { ActionBarProps } from './types.js';

	let {
		size = 'medium',
		children,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		flush = false,
		class: className,
		gap = 'condensed',
		ref = $bindable(),
		...rest
	}: ActionBarProps = $props();

	let isMenuOpen = $state(false);
	let moreButton = $state.raw<HTMLButtonElement | null>();
	let menu = $state.raw<HTMLDivElement | null>();
	let row = $state.raw<HTMLDivElement>();

	const items = useClippedItems<Snippet>();
	const isOverflowing = $derived(items.clipped.length > 0);

	setActionBarContext({
		get size() {
			return size;
		},
		add: items.add,
		isOverflowing: items.has,
		focusMoreButton: () => moreButton?.focus()
	});

	useOverflowFocus({
		get clipped() {
			return items.clipped.map(([element]) => element);
		},
		get row() {
			return row;
		},
		get moreButton() {
			return moreButton;
		},
		get menu() {
			return menu;
		},
		close: () => (isMenuOpen = false)
	});

	const focusable =
		':is(button, a, input, [tabindex]):not(:disabled):not([data-overflowing]):not([data-more-button-inactive])';
	const toolbar = (element: HTMLElement) =>
		startFocusZone(element, {
			bindKeys: FocusKeys.ArrowHorizontal | FocusKeys.HomeAndEnd,
			focusOutBehavior: 'wrap',
			focusableElementFilter: (item) => item.matches(focusable),
			observedAttributes: ['data-overflowing', 'data-more-button-inactive']
		});
</script>

<div
	bind:this={ref}
	{...rest}
	class={[className, 'Nav']}
	data-component="ActionBar"
	data-flush={flush}
>
	<div
		role="toolbar"
		class="List"
		aria-label={ariaLabel}
		aria-labelledby={ariaLabelledBy}
		data-gap={gap}
		data-size={size}
		data-has-overflow={isOverflowing}
		{@attach items.follow}
		{@attach toolbar}
	>
		<div bind:this={row} class="OverflowContainer">
			<!-- An empty first element allows the real first item to wrap to the next line and get clipped. -->
			<div class="OverflowSpacer"></div>
			{@render children?.()}
		</div>
		<ActionMenu bind:open={isMenuOpen}>
			<ActionMenu.Anchor>
				{#snippet children(anchor)}
					<IconButton
						{...anchor}
						variant="invisible"
						aria-label="More items"
						class="MoreButton"
						data-more-button-inactive={isOverflowing ? undefined : true}
						{size}
						bind:ref={moreButton}
					>
						{#snippet icon()}<KebabHorizontalIcon />{/snippet}
					</IconButton>
				{/snippet}
			</ActionMenu.Anchor>
			<ActionMenu.Overlay bind:ref={menu}>
				<ActionList>
					{#each items.clipped as [element, inMenu] (element)}{@render inMenu()}{/each}
				</ActionList>
			</ActionMenu.Overlay>
		</ActionMenu>
	</div>
</div>

<style>
	.List {
		position: relative;
		display: flex;
		min-width: 0;

		/* wonder why this is here */
		margin-bottom: -1px;
		list-style: none;
		align-items: flex-start;
		gap: var(--actionbar-gap, var(--stack-gap-condensed));
		overflow: hidden;
		/* Explicit height is required to clip wrapped items */
		height: var(--actionbar-height, var(--control-small-size));

		/* Scroll-based animations have no effect unless the container is scrollable (has overflow, even with overflow:hidden)
		so we can use them to detect overflow. It would be cleaner to use scroll-state container queries for this, but
		browser support for scroll-driven animations is slightly better. */
		animation: detect-overflow linear;
		animation-timeline: scroll(self block);

		/* Isolate the frequent overflow-driven reflows (JS visibility toggling + item wrapping) so they
		can't invalidate ancestor layout. Safe because the list already clips (overflow: hidden) and the
		More menu is portaled, so it isn't affected by the new containing block/stacking context. */
		contain: layout;

		/* After initial render, JS is used to control visibility which provides progressive enhancement for unsupported browsers */
		&[data-has-overflow='true'] {
			--morebutton-display: flex;

			/* Starts it again once nothing overflows, which Safari doesn't notice by itself as items are removed */
			animation-name: none;
		}

		&:where([data-size='small']) {
			--actionbar-height: var(--control-small-size);
		}

		&:where([data-size='medium']) {
			--actionbar-height: var(--control-medium-size);
		}

		&:where([data-size='large']) {
			--actionbar-height: var(--control-large-size);
		}

		/* Gap scale (mirrors Stack) */
		&:where([data-gap='none']) {
			--actionbar-gap: 0;

			& :global(.Divider) {
				padding: 0 var(--base-size-8);
			}
		}

		&:where([data-gap='condensed']) {
			--actionbar-gap: var(--stack-gap-condensed);
		}

		& :global([data-overflowing]) {
			/* Hide overflowing items. Even though they are clipped by `overflow: hidden`, setting `visibility: hidden` ensures
			they can't accidentally be shown and also hides them from screen readers / keyboard nav. `!important` prevents
			consumers from unintentionally overriding this and breaking accessibility. */
			visibility: hidden !important;
		}
	}

	@keyframes detect-overflow {
		0%,
		100% {
			--morebutton-display: flex;
		}
	}

	.Nav {
		display: flex;
		padding-inline: var(--base-size-16);
		justify-content: flex-end;
		align-items: center;

		&:where([data-flush='true']) {
			padding-inline: 0;
		}
	}

	.OverflowContainer {
		display: flex;
		flex-wrap: wrap;
		gap: inherit;
		justify-content: flex-end;
		overflow: hidden;

		/* Contain the wrap/measure reflows to this subtree. */
		contain: layout;

		.OverflowSpacer {
			height: var(--actionbar-height);
		}
	}

	.List :global(.MoreButton) {
		display: var(--morebutton-display, none);
	}
</style>
