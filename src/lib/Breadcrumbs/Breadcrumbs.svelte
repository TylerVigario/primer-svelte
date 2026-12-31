<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Breadcrumbs/Breadcrumbs.tsx and Breadcrumbs.module.css, in github.com/primer/react.

	It leaves out `Breadcrumb`, its older name, which Primer has deprecated.

	It departs from Primer in that:
	- each crumb draws the list item around it, which Primer's draws around each of its children, so for one
	  that is null or false too (primer/react issue 9598).
	- it follows the width of its crumbs, such as of one whose text comes later. Primer's measures them only
	  as it draws itself again (issue 9600).
	- it measures its button, and counts parts of a pixel. Primer's takes more room than there is for them in
	  a box that is only as wide as the crumbs, and puts them in the menu there (issue 9601).
	- as the crumb that has the focus goes into the menu, the button that opens the menu has the focus, and as
	  that goes, the last crumb. As a crumb leaves the menu while it is open, the first one there has the
	  focus. Primer's loses it (issue 9597).
	- the menu closes as the focus leaves the breadcrumbs. Primer's stays open (issue 9590).
	- a list that wraps is a flex container, as there can be a space between two items in Svelte, which would
	  be drawn. It looks the same.
	- the menu's button and all crumbs are on the page from the start, hidden where Primer's aren't there.
	  Svelte takes over what the server drew before it knows how many crumbs there are, and has to find the
	  same elements.
	- it passes its attributes on, such as the data-sveltekit-* ones, which are for all links in it, and an
	  `aria-label` in another language.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	Links to the pages above this one, the closest one last, and then this one. It can put the ones there is
	no room for in a menu.

	```svelte
	<Breadcrumbs overflow="menu">
		<Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
		<Breadcrumbs.Item href="/teams">Teams</Breadcrumbs.Item>
		<Breadcrumbs.Item href="/teams/design" selected>Design</Breadcrumbs.Item>
	</Breadcrumbs>
	```
-->
<script lang="ts">
	import { iterateFocusableElements } from '@primer/behaviors/utils';
	import { tick, untrack } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import type { Crumb } from './BreadcrumbsContext.js';
	import BreadcrumbsItems from './BreadcrumbsItems.svelte';
	import BreadcrumbsMenu from './BreadcrumbsMenu.svelte';
	import BreadcrumbsSeparator from './BreadcrumbsSeparator.svelte';
	import type { BreadcrumbsProps } from './types.js';
	import { useFittingCrumbs } from './useFittingCrumbs.svelte.js';

	let {
		class: className,
		children,
		overflow = 'wrap',
		variant = 'normal',
		onfocusout,
		...rest
	}: BreadcrumbsProps = $props();

	const hasMenu = $derived(overflow !== 'wrap');
	const withRoot = $derived(overflow === 'menu-with-root');

	let firstTotal = $state<number>();
	let isMenuOpen = $state(false);
	let menuButton = $state.raw<HTMLButtonElement | null>();
	let menuOverlay = $state.raw<HTMLElement | null>();

	const fitting = useFittingCrumbs({
		get isOn() {
			return hasMenu;
		},
		get withRoot() {
			return withRoot;
		},
		get firstTotal() {
			return firstTotal ?? 0;
		}
	});
	const crumbs = new SvelteMap<Element, Crumb>();
	const inMenu = $derived(
		fitting.collapsed.flatMap((item): [Element, Crumb][] => {
			const crumb = crumbs.get(item);
			return crumb ? [[item, crumb]] : [];
		})
	);

	const row = {
		get hasMenu() {
			return hasMenu;
		},
		get isPlain() {
			return fitting.inMenu === 0;
		},
		isCollapsed: fitting.isCollapsed,
		menuBefore: (item: Element | null | undefined, firstPlace: number) =>
			withRoot && fitting.placeOf(item, firstPlace) === 1 ? menu : undefined,
		add(item: Element, crumb: Crumb) {
			crumbs.set(item, crumb);
			return () => crumbs.delete(item);
		}
	};

	/** Whether the menu or its button has the focus, or had it as they were taken off the page. */
	let hasMenuFocus = false;

	/** Keeps the focus as what has it is about to go: a crumb of the row or the menu, or the menu's button. */
	$effect.pre(() => {
		const { activeElement } = document;
		const isIn = (element: Element | null | undefined) => element?.contains(activeElement);

		// To avoid an empty menu, as there comes to be room for all crumbs or some are removed.
		if (!fitting.inMenu) {
			isMenuOpen = false;
			hasMenuFocus = false;
		}

		const wasCollapsed = fitting.collapsed.some(isIn);
		const wasInMenu = untrack(() => isIn(menuOverlay));
		if (!wasCollapsed && !wasInMenu && !untrack(() => isIn(menuButton))) return;

		fitting.onceDrawn(() => {
			const now = document.activeElement;
			// Something else on the page may have it by then.
			if (now !== activeElement && now !== document.body) return;
			if (!fitting.inMenu) focusFirst(fitting.last);
			else if (!wasInMenu) menuButton?.focus();
			else if (!menuOverlay?.contains(now)) focusFirst(menuOverlay);
		});
	});

	async function leaveMenu({ currentTarget }: FocusEvent) {
		const item = currentTarget as HTMLElement;
		// Chromium also reports it for an element that is being taken off the page. Safari doesn't.
		await tick();
		if (item.isConnected && !item.contains(document.activeElement)) hasMenuFocus = false;
	}

	// Nor does Safari as the menu closes with the focus in it.
	$effect(() => {
		if (!isMenuOpen && document.activeElement !== untrack(() => menuButton)) hasMenuFocus = false;
	});

	// The menu is drawn anew as another crumb comes to be the second one, as it goes before that.
	$effect(() => {
		if (menuButton && hasMenuFocus && document.activeElement === document.body) menuButton.focus();
	});

	function focusFirst(container: Element | null | undefined) {
		if (container)
			iterateFocusableElements(container as HTMLElement)
				.next()
				.value?.focus();
	}
</script>

{#snippet menu()}
	<li
		class="BreadcrumbsItem"
		data-overflow-menu=""
		hidden={row.isPlain}
		onfocusin={() => (hasMenuFocus = true)}
		onfocusout={leaveMenu}
	>
		<BreadcrumbsMenu
			count={fitting.inMenu || Math.max(0, fitting.total - 1)}
			crumbs={inMenu}
			bind:open={isMenuOpen}
			bind:button={menuButton}
			bind:overlay={menuOverlay}
		/>
		<BreadcrumbsSeparator />
	</li>
{/snippet}

<nav
	aria-label="Breadcrumbs"
	{...rest}
	class={[className, 'BreadcrumbsBase']}
	data-overflow={overflow}
	data-variant={variant}
	data-component="Breadcrumbs"
	onfocusout={(event) => {
		onfocusout?.(event);
		const next = event.relatedTarget as Node | null;
		if (next && !event.currentTarget.contains(next)) isMenuOpen = false;
	}}
	{@attach hasMenu && fitting.follow}
>
	<ol
		class="BreadcrumbsList"
		data-narrow-collapse={overflow === 'menu' && fitting.total > 2 ? '' : undefined}
	>
		{#if overflow === 'menu'}{@render menu()}{/if}
		<BreadcrumbsItems bind:firstTotal {row} {children} />
	</ol>
</nav>

<style>
	.BreadcrumbsBase {
		display: flex;
		justify-content: space-between;
		width: 100%;
	}

	/* The menu modes fit the crumbs to the width the parent offers. As a flex item the nav would
	otherwise never shrink below its crumbs, so they would always measure as fitting and nothing
	would collapse until the parent was narrower than every crumb together. */
	.BreadcrumbsBase:where([data-overflow^='menu']) {
		min-width: 0;
	}

	.BreadcrumbsList {
		display: flex;
		flex-wrap: wrap;
		padding-inline-start: 0;
		margin-top: 0;
		margin-bottom: 0;
	}

	.BreadcrumbsBase:where([data-overflow^='menu']) > .BreadcrumbsList {
		flex-wrap: nowrap;
		white-space: nowrap;
	}

	.BreadcrumbsList > :global(.ItemWrapper) {
		display: inline-block;
		list-style: none;

		&::after {
			display: inline-block;
			height: 0.8em;
			margin: 0 0.5em;
			font-size: var(--text-body-size-medium);
			content: '';
			border-right: 0.1em solid var(--fgColor-muted);
			transform: rotate(15deg) translateY(0.0625em);
		}

		&:last-child::after {
			content: none;
		}
	}

	/* One line is as tall as its crumbs, and lines that wrap as the text around them */
	.BreadcrumbsBase:where([data-overflow^='menu']) > .BreadcrumbsList > :global(.ItemWrapper) {
		font-size: var(--text-body-size-medium);
	}

	.BreadcrumbsList > :global(.BreadcrumbsItem) {
		display: inline-grid;
		grid-auto-flow: column;
		align-items: center;
		flex: 0 99999 auto;
		min-width: auto;
		white-space: nowrap;
		list-style: none;

		/* allow menu items to wrap line */
		&:global([data-overflow-menu]) {
			white-space: normal;
		}

		/* A collapsed crumb that can reappear at wider sizes. It stays mounted, so it never remounts
		and can still be measured. It stays in flow as a zero-size item: out-of-flow (absolute)
		boxes made resize layout measurably slower. The grid track is sized to the content, not to
		the zero-width item, so the crumb keeps its natural width whatever its `min-width` is.
		Without that it would shrink to its minimum, measure narrower than it is when shown, and
		the fit would flip between the two. */
		&:global([data-collapsed]) {
			grid-auto-columns: max-content;
			flex: none;
			width: 0;
			height: 0;
			overflow: hidden;
			visibility: hidden;
			pointer-events: none;
		}

		/* The overflow menu is rendered but hidden while nothing is collapsed, so the pre-hydration
		narrow rule below can show it. */
		&:global([hidden]) {
			display: none;
		}
	}

	/*
	 * Before hydration, CSS approximates the rules JS applies once it can measure. JS sets
	 * `data-hydrated` as it starts to follow the crumbs, before measuring, so none of this applies
	 * afterwards or costs anything at runtime.
	 *
	 * Crumbs that don't fit are clipped at the start, so the leaf stays visible and nothing
	 * paints outside the nav. Browsers don't scroll a partially visible focus target into view, so
	 * while a crumb has focus the list wraps and every crumb is fully visible. It is start-aligned
	 * because content that overflows the start edge can't be scrolled to, and snaps to the leaf
	 * initially.
	 */
	.BreadcrumbsBase:where([data-overflow^='menu']:not(:global([data-hydrated]))) > .BreadcrumbsList {
		min-width: 0;
		flex: 1 1 auto;
		overflow: hidden;
		scroll-snap-type: x mandatory;

		& > :global(:last-child) {
			scroll-snap-align: end;
		}

		&:focus-within {
			flex-wrap: wrap;
		}
	}

	/* The narrow rule uses the container width. A viewport query never shows the narrow layout
	when JS wouldn't, unless the nav is wider than the viewport. A container query would be
	exact, but its size containment collapses content-sized containers to 0px. */
	@media (max-width: 543.98px) {
		.BreadcrumbsBase:where([data-overflow='menu']:not(:global([data-hydrated])))
			> .BreadcrumbsList[data-narrow-collapse] {
			& > :global(:not(:last-child, [data-overflow-menu])) {
				display: none;
			}

			& > :global([hidden]) {
				display: inline-grid;
			}
		}
	}
</style>
