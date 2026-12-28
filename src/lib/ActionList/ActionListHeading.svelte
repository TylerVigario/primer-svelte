<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ActionList/Heading.tsx and Heading.module.css, in github.com/primer/react.

	It leaves out nothing but Primer's `__SLOT__` marker, by which Primer's list finds it among its
	children.

	It departs from Primer only in that:
	- its ref is a bindable prop, where React forwards a ref.
	- given its own id, it tells its list that id in the browser, as a Svelte component can't read a part's
	  props. Until the page hydrates, the list names the id it would have given it.
	- its class is ActionListHeader, where Primer's CSS modules give it a hashed name. Its rules are for the
	  whole page, as Heading draws it, and name Heading's class beside its own.
-->
<!--
	@component
	A heading that names an ActionList. Given to the list as its `heading`. A menu has none, as the button
	that opens it names it.
-->
<script lang="ts">
	import Heading from '../Heading/Heading.svelte';
	import { invariant } from '../internal/utils/invariant.js';
	import {
		getActionListContainerContext,
		getListContext,
		tellOwnId
	} from './ActionListContext.svelte.js';
	import type { ActionListHeadingProps } from './types.js';

	let {
		as,
		size,
		visuallyHidden = false,
		class: className,
		id,
		ref = $bindable(),
		...rest
	}: ActionListHeadingProps = $props();

	const list = getListContext();
	const { container } = getActionListContainerContext();
	tellOwnId(() => id, list.setOwnHeadingId);

	invariant(
		container !== 'ActionMenu',
		`ActionList.Heading shouldn't be used within an ActionMenu container. Menus are labelled by the menu button's name.`
	);
</script>

<Heading
	{as}
	variant={size}
	bind:ref
	id={id ?? list.headingId}
	class={[className, 'ActionListHeader', { InternalVisuallyHidden: visuallyHidden }]}
	data-component="ActionList.Heading"
	data-list-variant={list.variant}
	{...rest}
/>

<style>
	:global(.Heading.ActionListHeader) {
		margin-block-end: var(--base-size-8);
	}

	:global(.Heading.ActionListHeader:where([data-list-variant='full'])) {
		margin-inline-start: var(--base-size-8);
	}

	:global(
		.Heading.ActionListHeader:where(
				[data-list-variant='inset'],
				[data-list-variant='horizontal-inset']
			)
	) {
		margin-inline-start: calc(var(--control-medium-paddingInline-condensed) + var(--base-size-8));
	}

	/* _VisuallyHidden.module.css */
	:global(.Heading.ActionListHeader.InternalVisuallyHidden) {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border-width: 0;
	}
</style>
