<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	BreadcrumbsItem, ItemSeparator and the element around each crumb in
	packages/react/src/Breadcrumbs/Breadcrumbs.tsx, with their rules in Breadcrumbs.module.css, in
	github.com/primer/react.

	It leaves out:
	- a component as `as`, and `to`, which is for one. Svelte draws an element by its name.
	- the data-index attribute, which Primer's finds its crumbs by.

	It departs from Primer in that:
	- it draws the list item around it, which Primer's Breadcrumbs draws around each of its children. So a
	  crumb is one link, where Primer's can have more beside it.
	- one whose `aria-current` is "false" doesn't look like the current page (primer/react issue 9599).
	- it stays in the row, hidden, while the menu that has it is open. Primer's goes, which gives it to the
	  menu with its id. The menu's has no id here.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A link in a Breadcrumbs, to a page above this one, or to this one.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'a'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { getBreadcrumbsContext } from './BreadcrumbsContext.js';
	import BreadcrumbsSeparator from './BreadcrumbsSeparator.svelte';
	import type { BreadcrumbsItemProps } from './types.js';

	let { as, ref = $bindable(), ...rest }: BreadcrumbsItemProps<As> = $props();

	// As those of a link, as what is done with them here is the same for any element.
	type LinkProps = Omit<BreadcrumbsItemProps, 'as' | 'ref'>;
	const {
		children,
		class: className,
		id,
		selected = false,
		...own
	} = $derived(rest as unknown as LinkProps);

	const context = getBreadcrumbsContext();
	const place = context.claimPlace();
	const row = $derived(context.row);

	let item = $state.raw<HTMLLIElement>();
	const isCollapsed = $derived(row.isCollapsed(item, place));
	const element = $derived((as ?? 'a') as string);
	const attributes = $derived({ 'aria-current': selected ? ('page' as const) : undefined, ...own });

	const getRef = () => ref as HTMLElement | null | undefined;
	const setRef = (drawn: HTMLElement | null | undefined) => (ref = drawn as typeof ref);

	const crumb = {
		get element() {
			return element;
		},
		get attributes() {
			return { ...attributes, class: className };
		},
		get children() {
			return children;
		}
	};
</script>

{@render row.menuBefore(item, place)?.()}
<li
	bind:this={item}
	class={row.isPlain ? 'ItemWrapper' : 'BreadcrumbsItem'}
	data-collapsed={isCollapsed ? '' : undefined}
	{@attach (drawn: Element) => row.add(drawn, crumb)}
>
	<svelte:element
		this={element}
		bind:this={getRef, setRef}
		{id}
		class={[className, 'Item', selected && 'selected']}
		data-component="Breadcrumbs.Item"
		{...attributes}
	>
		{@render children?.()}
	</svelte:element>{#if row.hasMenu}<BreadcrumbsSeparator />{/if}
</li>

<style>
	.Item {
		display: inline-block;
		font-size: var(--text-body-size-medium);

		&:focus-visible {
			border-radius: var(--borderRadius-small);
			outline: 2px solid var(--focus-outlineColor);
			outline-offset: 2px;
			box-shadow: none;
		}
	}

	:global([data-variant='normal']) .Item {
		color: var(--fgColor-link);
		text-decoration: none;

		&:is(:not([aria-current]), [aria-current='false']):hover {
			text-decoration: underline;
		}

		&:focus-visible {
			text-decoration: none;
		}

		&[aria-current]:not([aria-current='false']) {
			color: var(--fgColor-default);
		}
	}

	:global([data-variant='spacious']) .Item {
		color: var(--fgColor-default);
		text-decoration: none;
		padding-inline: var(--base-size-6);
		padding-block: var(--base-size-4);
		border-radius: var(--borderRadius-medium);

		&:hover {
			background: var(--control-transparent-bgColor-hover);
			text-decoration: none;
		}

		&[aria-current]:not([aria-current='false']) {
			font-weight: var(--base-text-weight-semibold);
		}
	}
</style>
