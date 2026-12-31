<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/UnderlineNav/UnderlineNavItem.tsx and UnderlineNavItem.module.css, and UnderlineItem and
	LoadingCounter in packages/react/src/internal/components/UnderlineTabbedInterface.tsx, with their rules in
	UnderlineTabbedInterface.module.css, in github.com/primer/react.

	It leaves out:
	- a component as `as`. Svelte draws an element by its name.
	- `icon`, which Primer has deprecated for `leadingVisual`.

	It departs from Primer in that:
	- an `onclick` or `onkeydown` runs along with `onSelect`, before it, and preventing the event's default
	  keeps `onSelect` from being called. In Primer's they take the place of `onSelect` (primer/react issue
	  8943).
	- Enter calls `onSelect` once. In Primer's it does twice, until its pull request 8986.
	- Space doesn't scroll the page where it calls `onSelect` (issue 9568).
	- its label is drawn a second time, hidden, to keep room for it in bold. Primer's has a copy of its text in
	  an attribute, which a Svelte component can't read before it is drawn.
	- its leading visual is a snippet, and its ref a bindable prop, where React forwards a ref.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A link in an UnderlineNav, to one of the views it is for.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'a'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import CounterLabel from '../CounterLabel/CounterLabel.svelte';
	import type { UnderlineNavItemProps } from './types.js';
	import { getUnderlineNavContext } from './UnderlineNavContext.js';
	import UnderlineNavLoadingCounter from './UnderlineNavLoadingCounter.svelte';

	let { as, ref = $bindable(), ...rest }: UnderlineNavItemProps<As> = $props();

	// As those of a link, as what is done with them here is the same for a button.
	type LinkProps = Omit<UnderlineNavItemProps, 'as' | 'ref'>;
	const {
		children,
		class: className,
		counter,
		id,
		leadingVisual,
		onclick,
		onkeydown,
		onSelect,
		tabindex,
		...own
	} = $derived(rest as unknown as LinkProps);

	const nav = getUnderlineNavContext();

	const element = $derived((as ?? 'a') as string);
	const ariaCurrent = $derived(own['aria-current']);

	const handleClick: LinkProps['onclick'] = (event) => {
		onclick?.(event);
		if (!event.defaultPrevented) onSelect?.(event);
	};

	const handleKeydown: LinkProps['onkeydown'] = (event) => {
		onkeydown?.(event);
		// The browser makes a click of the other key, and in a button of this one too.
		if (event.key !== ' ' || element === 'button' || event.defaultPrevented || !onSelect) return;
		onSelect(event);
		// Keeps Space from scrolling.
		event.preventDefault();
	};

	// What the item has in the row and in the menu, whose items have their own way with the keys.
	const attributes = $derived({
		...(element === 'a' ? { href: '#' } : {}),
		...own,
		onclick: handleClick,
		onkeydown
	});

	const getRef = () => ref as HTMLElement | null | undefined;
	const setRef = (drawn: HTMLElement | null | undefined) => (ref = drawn as typeof ref);

	let li = $state.raw<HTMLLIElement>();
	const isClipped = $derived(nav.items.has(li));

	const entry = {
		get element() {
			return element;
		},
		get attributes() {
			return attributes;
		},
		get children() {
			return children;
		},
		get counter() {
			return counter;
		},
		get isCurrent() {
			return Boolean(ariaCurrent) && ariaCurrent !== 'false';
		}
	};
</script>

<li
	bind:this={li}
	class="UnderlineNavItem"
	aria-hidden={isClipped ? true : own['aria-hidden']}
	{@attach (drawn: Element) => nav.items.add(drawn, entry)}
>
	<svelte:element
		this={element}
		bind:this={getRef, setRef}
		{...attributes}
		onkeydown={handleKeydown}
		{id}
		tabindex={isClipped ? -1 : tabindex}
		class={[className, 'UnderlineItem']}
	>
		{#if leadingVisual}
			<span data-component="icon">{@render leadingVisual()}</span>
		{/if}
		{#if children}
			<!-- prettier-ignore -->
			<span data-component="text"><span class="BoldCopy" aria-hidden="true">{@render children()}</span>{@render children()}</span>
		{/if}
		{#if counter != null}
			<span data-component="counter">
				{#if nav.loadingCounters}
					<UnderlineNavLoadingCounter />
				{:else}
					<CounterLabel>{counter}</CounterLabel>
				{/if}
			</span>
		{/if}
	</svelte:element>
</li>

<style>
	.UnderlineNavItem {
		display: flex;
		flex-direction: column;
		align-items: center;
		overflow: hidden;

		&[aria-hidden] {
			/* Overflowing items will already be clipped out of view, but might as well
			also hide them for performance and to ensure they can't accidentally appear */
			visibility: hidden;
		}
	}

	.UnderlineItem {
		/* underline tab specific styles */
		position: relative;
		display: inline-flex;
		font: inherit;
		font-size: var(--text-body-size-medium);
		line-height: var(--text-body-lineHeight-medium, 1.4285);
		color: var(--fgColor-default);
		text-align: center;
		text-decoration: none;
		cursor: pointer;
		background-color: transparent;
		border: 0;
		border-radius: var(--borderRadius-medium);
		max-width: 100%;
		margin-bottom: var(--base-size-8);
		height: var(--base-size-32);

		/* button resets */
		appearance: none;
		padding-inline: var(--base-size-8);
		padding-block: var(--base-size-6);
		align-items: center;

		@media (hover: hover) {
			&:hover {
				text-decoration: none;
				background-color: var(--bgColor-neutral-muted);
				transition: background-color 0.12s ease-out;
			}
		}
	}

	.UnderlineItem:focus {
		outline: 2px solid transparent;
		box-shadow: inset 0 0 0 2px var(--fgColor-accent);

		/* where focus-visible is supported, remove the focus box-shadow */
		&:not(:focus-visible) {
			box-shadow: none;
		}
	}

	/* a visibly hidden copy of the label in bold, reserving box space for when label becomes bold on selected */
	.UnderlineItem .BoldCopy {
		display: block;
		height: 0;
		font-weight: var(--base-text-weight-semibold);
		white-space: nowrap;
		visibility: hidden;
	}

	.UnderlineItem [data-component='icon'] {
		display: inline-flex;
		color: var(--fgColor-muted);
		align-items: center;
		margin-inline-end: var(--base-size-8);
	}

	/* Truncate items if necessary (should only ever apply to the last item after everything else overflows) */
	.UnderlineItem [data-component='text'] {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.UnderlineItem [data-component='counter'] {
		margin-inline-start: var(--base-size-8);
		display: flex;
		align-items: center;
	}

	.UnderlineItem::after {
		position: absolute;
		inset: auto 0 0;
		margin-bottom: calc(-1 * var(--base-size-8));
		height: 2px;
		pointer-events: none;
		content: '';
		background-color: transparent;
	}

	.UnderlineItem[aria-current]:not([aria-current='false']) [data-component='text'] {
		font-weight: var(--base-text-weight-semibold);
	}

	.UnderlineItem[aria-current]:not([aria-current='false'])::after {
		background-color: var(
			--underlineNav-borderColor-active,
			var(--color-primer-border-active, #fd8c73)
		);

		@media (forced-colors: active) {
			/* Support for Window Force Color Mode https://learn.microsoft.com/en-us/fluent-ui/web-components/design-system/high-contrast */
			background-color: LinkText;
		}
	}
</style>
