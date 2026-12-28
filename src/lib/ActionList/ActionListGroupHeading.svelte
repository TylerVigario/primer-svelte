<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): GroupHeading in
	packages/react/src/ActionList/Group.tsx, its styles in Group.module.css, and .Description in
	ActionList.module.css, in github.com/primer/react.

	It leaves out:
	- GroupHeading.LeadingVisual and GroupHeading.TrailingAction, which are behind feature flags in
	  Primer.
	- `size` and `visuallyHidden`, which do nothing in Primer's.
	- Primer's `__SLOT__` marker, by which Primer's group finds it among its children.

	It departs from Primer only in that:
	- given its own id, it tells its group that id in the browser, as a Svelte component can't read a
	  part's props. Until the page hydrates, the group names the id it would have given it.
	- in a menu or a listbox its id is on its text, as Primer's generated one is. Primer has one of the
	  app's on what is around the text too.
	- its classes are GroupHeadingWrap, GroupHeading and Description, where Primer's CSS modules give them
	  hashed names, and Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	The heading of an ActionList.Group. Given to the group as its `groupHeading`. In a menu or a listbox it
	is not a heading to screen readers, which are told it as the group's name.
-->
<script lang="ts">
	import { invariant } from '../internal/utils/invariant.js';
	import {
		getGroupContext,
		getListContext,
		isPlainList,
		tellOwnId
	} from './ActionListContext.svelte.js';
	import type { ActionListGroupHeadingProps } from './types.js';

	let {
		as,
		variant = 'subtle',
		auxiliaryText,
		headingWrapElement = 'div',
		class: className,
		id,
		children,
		...rest
	}: ActionListGroupHeadingProps = $props();

	const list = getListContext();
	const group = getGroupContext();
	const isPlain = $derived(isPlainList(list.role));
	tellOwnId(() => id, group.setOwnHeadingId);

	$effect.pre(() => {
		if (!children) return;
		invariant(
			!isPlain || as,
			`You are setting a heading for a list, that requires a heading level. Please use 'as' prop to set a proper heading level.`
		);
		invariant(
			isPlain || !as,
			`Looks like you are trying to set a heading level to a ${list.role} role. Group headings for ${list.role} type action lists are for representational purposes, and rendered as divs. Therefore they don't need a heading level.`
		);
	});
</script>

<svelte:element
	this={headingWrapElement}
	{...isPlain ? {} : { role: 'presentation', 'aria-hidden': true, ...rest }}
	class="GroupHeadingWrap"
	data-variant={variant}
	data-component="GroupHeadingWrap"
>
	<svelte:element
		this={isPlain ? (as ?? 'h3') : 'span'}
		class={[className, 'GroupHeading']}
		id={id ?? group.headingId}
		{...isPlain ? rest : {}}
	>
		{@render children?.()}
	</svelte:element>
	{#if auxiliaryText}<div class="Description">{auxiliaryText}</div>{/if}
</svelte:element>

<style>
	.GroupHeadingWrap {
		display: flex;
		font-size: var(--text-body-size-small);
		font-weight: var(--base-text-weight-semibold);
		line-height: 18px;
		color: var(--fgColor-muted);
		flex-direction: column;
		padding-inline: var(--base-size-16);
		padding-block: var(--base-size-6);

		&:where([data-variant='filled']) {
			margin-block-start: calc(var(--base-size-8) - var(--borderWidth-thin));
			margin-block-end: var(--base-size-8);
			background: var(--bgColor-muted);
			border-top: solid var(--borderWidth-thin) var(--borderColor-muted);
			border-bottom: solid var(--borderWidth-thin) var(--borderColor-muted);
			padding-inline: var(--base-size-16);

			&:first-child {
				margin-block-start: 0;
			}
		}
	}

	.GroupHeading {
		margin: 0;
		font-size: var(--text-body-size-small);
		font-weight: var(--base-text-weight-semibold);
		color: var(--fgColor-muted);
		align-self: flex-start;
	}

	.Description {
		font-size: var(--text-body-size-small);
		font-weight: var(--base-text-weight-normal);
		line-height: 16px;
		color: var(--fgColor-muted);
	}
</style>
