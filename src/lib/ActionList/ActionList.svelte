<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/ActionList/List.tsx,
	and its styles in ActionList.module.css, in github.com/primer/react.

	It leaves out:
	- `disableItemGap`, which does something only in a NavList, and behind a feature flag.
	- ActionList.ContainerContext and ActionList.GroupContext, which are for components that have a list
	  inside them. This library's use them, and don't export them.
	- the styles of what NavList has in its items, which isn't ported.

	It departs from Primer in that:
	- a listbox or a tree with a `selectionVariant` of "multiple" says that more than one of its items can be
	  selected, with aria-multiselectable. Primer's doesn't.
	- it notices that an item gains or loses its description. Primer's does only as it is drawn again
	  itself, so its items can have labels of two weights.
	- an `aria-label` of its own names it where it has a heading too, which Primer's heading does (primer/react
	  issue 9155).
	- its heading is a snippet, where Primer's list finds it among its children.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is ActionList, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping
	  class, which makes each rule one class more specific.
-->
<!--
	@component
	A vertical list of things to do or to choose.

	```svelte
	<ActionList>
		<ActionList.Item onSelect={copy}>Copy link</ActionList.Item>
		<ActionList.LinkItem href="/edit">Edit file</ActionList.LinkItem>
		<ActionList.Divider />
		<ActionList.Item variant="danger" onSelect={remove}>Delete file</ActionList.Item>
	</ActionList>
	```
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'ul'">
	import { FocusKeys } from '@primer/behaviors';
	import { untrack } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { attachRef } from '../internal/utils/attachRef.js';
	import { startFocusZone } from '../internal/utils/focusZone.js';
	import {
		createPartId,
		getActionListContainerContext,
		setListContext
	} from './ActionListContext.svelte.js';
	import type { ActionListProps } from './types.js';

	let {
		as,
		variant = 'inset',
		selectionVariant,
		showDividers = false,
		role,
		disableFocusZone = false,
		heading,
		class: className,
		children,
		ref = $bindable(),
		...rest
	}: ActionListProps<As> = $props();

	const uid = $props.id();
	const headingId = createPartId(() => `${uid}-heading`);
	const container = getActionListContainerContext();

	// Typed as any element's, so that the element takes the attributes of any.
	const tag = $derived((as ?? 'ul') as keyof HTMLElementTagNameMap);
	const content = $derived(children);
	const attributes = $derived(rest as Record<string, unknown>);

	const listRole = $derived(role || container.listRole);
	const selection = $derived(selectionVariant ?? container.selectionVariant);
	const labelledBy = $derived.by(() => {
		if (attributes['aria-label']) return undefined;
		return heading ? headingId.current : container.listLabelledBy;
	});

	let described = $state(0);
	let plain = $state(0);

	setListContext({
		get variant() {
			return variant;
		},
		get selectionVariant() {
			return selection;
		},
		get role() {
			return listRole;
		},
		get headingId() {
			return headingId.current;
		},
		setOwnHeadingId: headingId.setOwn,
		countItem(hasDescription) {
			const count = (by: number) =>
				untrack(() => {
					if (hasDescription) described += by;
					else plain += by;
				});
			count(1);
			return () => count(-1);
		}
	});

	let drawn = $state.raw<HTMLElement | null>(null);
	const setRef = (element: HTMLElement | null) => (ref = element as typeof ref);
	const attachedRef = attachRef<HTMLElement>((element) => {
		drawn = element;
		setRef(element);
	});

	const hasFocusZone = $derived(
		container.enableFocusZone ??
			(!disableFocusZone && ['menu', 'menubar', 'listbox'].includes(listRole ?? ''))
	);
	const wraps = $derived(
		listRole === 'menu' ||
			container.container === 'SelectPanel' ||
			container.container === 'FilteredActionList'
	);

	$effect(() => {
		if (!drawn || !hasFocusZone) return;
		return startFocusZone(drawn, {
			bindKeys: FocusKeys.ArrowVertical | FocusKeys.HomeAndEnd | FocusKeys.PageUpDown,
			focusOutBehavior: wraps ? 'wrap' : 'stop'
		});
	});
</script>

{@render heading?.()}
<svelte:element
	this={tag}
	class={[className, 'ActionList']}
	role={listRole}
	aria-labelledby={labelledBy}
	aria-multiselectable={selection === 'multiple' && (listRole === 'listbox' || listRole === 'tree')
		? true
		: undefined}
	data-component="ActionList"
	data-dividers={showDividers}
	data-variant={variant}
	data-mixed-descriptions={described > 0 && plain > 0 ? true : undefined}
	{...attachedRef}
	{...attributes}
>
	{@render content?.()}
</svelte:element>

<style>
	.ActionList {
		padding: 0;
		margin: 0;
		list-style: none;

		& :global(ul) {
			padding: 0;
			margin: 0;
			list-style: none;
		}

		&:where([data-variant='inset']) {
			padding-block: var(--base-size-8);
		}

		&:where([data-variant='inset'], [data-variant='horizontal-inset']) {
			/* this is only to match default experience */
			& :global(.ActionListItem) {
				margin-inline: var(--base-size-8);
			}
		}

		&:where([data-variant='horizontal-inset']) {
			padding-bottom: var(--base-size-8);
		}

		&:where([data-dividers='true']) {
			/* place dividers on the wrapper that excludes leading visuals/actions */
			& :global(.ActionListSubContent)::before {
				position: absolute;
				top: -7px;
				display: block;
				width: 100%;
				height: 1px;
				content: '';
				background: var(--borderColor-muted);
			}

			/* hide if item is first of type with label::before, or is the first item after a sectionDivider */
			& :global(.ActionListItem:first-of-type .ActionListSubContent)::before,
			& :global(.Divider + .ActionListItem .ActionListSubContent)::before {
				visibility: hidden;
			}
		}

		/* Make sure that the first visible item isn't a divider */
		& :global(.Divider:first-child) {
			display: none;
		}

		/* if a list has a mix of items with and without descriptions, reset the label font-weight to normal */
		&[data-mixed-descriptions='true'] :global(.ItemLabel) {
			font-weight: var(--base-text-weight-normal);
		}
	}
</style>
