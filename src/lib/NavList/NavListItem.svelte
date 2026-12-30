<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Item and ItemWithSubNav in
	packages/react/src/NavList/NavList.tsx, in github.com/primer/react.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer in that:
	- an item with a SubNav has `open`, which can be bound. Primer's can only be told how it starts.
	- a SubNav that is closed while the current item is in it stays closed until another item in it is the
	  current one. Primer's opens again as the app is drawn again (primer/react issue 9556).
	- it is drawn open by the server too where a component of the app's draws the current item. Primer's
	  opens once it is in the browser (issue 9558).
	- it opens as an item in it comes to be the current one by itself, without the app drawing the item
	  again. Primer's stays closed (issue 9557).
	- an item with a SubNav passes its attributes on to its button, and is inactive with an
	  `inactiveText`. Primer's drops all of them (issue 9559).
	- an item with a SubNav has its chevron also where it has a trailing visual, which takes the chevron's
	  place in Primer's (issue 9560).
	- its SubNav is a snippet, where Primer's item finds it among its children.
	- its ref is a bindable prop, where React forwards a ref.
-->
<!--
	@component
	A link in a NavList, or a button that shows and hides the items inside it.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'a'">
	import { BROWSER } from 'esm-env';
	import { onMount, untrack, type Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import ActionListItemBase from '../ActionList/ActionListItemBase.svelte';
	import ActionListTrailingVisual from '../ActionList/ActionListTrailingVisual.svelte';
	import ActionListVisual from '../ActionList/ActionListVisual.svelte';
	import type { ActionListItemBaseProps } from '../ActionList/types.js';
	import { warning } from '../internal/utils/warning.js';
	import { ChevronDownIcon } from '../octicons/index.js';
	import { getSectionContext } from './NavListContext.svelte.js';
	import NavListSection from './NavListSection.svelte';
	import type { NavListItemProps } from './types.js';

	let {
		as,
		subNav,
		open = $bindable(),
		defaultOpen = false,
		'aria-current': ariaCurrent,
		id,
		inactiveText,
		trailingVisual,
		trailingAction,
		ref = $bindable(),
		...rest
	}: NavListItemProps<As> = $props();

	const uid = $props.id();
	const itemId = $derived((id as string | null | undefined) ?? uid);
	const subNavId = `${uid}-sub-nav`;
	const attributes = $derived(rest as Omit<ActionListItemBaseProps, 'ref'>);
	// A button has no use for a link's.
	const buttonAttributes = $derived({ ...attributes, href: undefined });
	const ownVisual = $derived(trailingVisual as Snippet | undefined);

	const section = getSectionContext();
	const isCurrent = $derived(!subNav && Boolean(ariaCurrent) && ariaCurrent !== 'false');
	if (!BROWSER && untrack(() => isCurrent)) section.countCurrent?.();
	$effect(() => (isCurrent ? section.countCurrent?.() : undefined));

	let hasCurrent = $state<boolean>();

	// What it last was, which it keeps while the app gives it no open. Svelte drops what open was set to
	// when the app spreads a new object of props.
	let lastOpen: boolean | undefined;

	function isOpen() {
		if (open !== undefined && open !== lastOpen) lastOpen = undefined;
		return open ?? lastOpen ?? (defaultOpen || Boolean(hasCurrent));
	}

	function setOpen(next: boolean) {
		lastOpen = next;
		open = next;
	}

	let isMounted = false;
	onMount(() => {
		// From here on it is as it was left, whatever comes to be the current item elsewhere.
		if (subNav && open === undefined && isOpen()) setOpen(true);
		isMounted = true;
	});

	$effect(() => {
		warning(defaultOpen && !subNav, 'NavList.Item must have a NavList.SubNav to use defaultOpen.');
		warning(
			subNav && trailingAction,
			'A NavList.Item with a NavList.SubNav can not have a NavList.TrailingAction, which is not drawn.'
		);
	});
</script>

{#if subNav && !inactiveText}
	<ActionListItemBase
		{...buttonAttributes}
		id={itemId}
		aria-expanded={isOpen()}
		aria-controls={subNavId}
		active={!isOpen() && hasCurrent}
		onSelect={() => setOpen(!isOpen())}
		data-component="NavList.Item"
		bind:ref
	>
		<!-- prettier-ignore -->
		{#snippet trailingVisual()}{@render end()}{/snippet}
		{#snippet subItem()}
			<NavListSection
				bind:hasCurrent
				onCurrent={() => {
					if (isMounted) setOpen(true);
				}}
				buttonId={itemId}
				{subNavId}
				children={subNav}
			/>
		{/snippet}
	</ActionListItemBase>
{:else}
	<ActionListItemBase
		{...subNav ? buttonAttributes : attributes}
		link={(as ?? 'a') as string}
		id={itemId}
		{inactiveText}
		{trailingVisual}
		trailingAction={subNav ? undefined : trailingAction}
		aria-current={subNav ? undefined : ariaCurrent}
		active={isCurrent}
		data-component="NavList.Item"
		bind:ref
	/>
{/if}

<!-- prettier-ignore -->
{#snippet end()}{#if ownVisual}{@render ownVisual()}<ActionListVisual
			class="TrailingVisual"
			data-component="ActionList.TrailingVisual"
		><ChevronDownIcon class="ExpandIcon" /></ActionListVisual>{:else}<ActionListTrailingVisual><ChevronDownIcon
			class="ExpandIcon"
		/></ActionListTrailingVisual>{/if}{/snippet}
