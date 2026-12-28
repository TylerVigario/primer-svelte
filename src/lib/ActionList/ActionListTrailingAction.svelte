<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ActionList/TrailingAction.tsx, and its styles in ActionList.module.css, in
	github.com/primer/react.

	It leaves out nothing but Primer's `__SLOT__` marker, by which Primer's item finds it among its
	children.

	It departs from Primer in that:
	- the corners it has square are those by the item in right-to-left text too, and so is the space
	  before its spinner. Primer's are the left ones there, at the end of the row.
	- its icon is a snippet, where Primer's is a component.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are TrailingAction and TrailingActionButton, where Primer's CSS modules give them hashed
	  names, and Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A button or link at the end of an item, for something else to do with it. Given to the item as its
	`trailingAction`.
-->
<script lang="ts">
	import Button from '../Button/Button.svelte';
	import IconButton from '../Button/IconButton.svelte';
	import { getItemContext } from './ActionListContext.svelte.js';
	import type { ActionListTrailingActionProps } from './types.js';

	let {
		as = 'button',
		icon,
		label,
		class: className,
		style,
		loading,
		tooltipDirection = 'w',
		ref = $bindable(),
		...rest
	}: ActionListTrailingActionProps = $props();

	const item = getItemContext();
	$effect.pre(() => {
		if (!loading) return;
		item.setActionLoading?.(true);
		return () => item.setActionLoading?.(false);
	});

	// Plain attributes to the two, whose own types ask which element they are for.
	const attributes: object = $derived({
		as,
		variant: 'invisible',
		loading,
		class: 'TrailingActionButton',
		...rest
	});

	const getRef = () => ref as HTMLButtonElement | null | undefined;
	const setRef = (drawn: HTMLButtonElement | null | undefined) => (ref = drawn);
</script>

<span class={[className, 'TrailingAction']} data-component="ActionList.TrailingAction" {style}>
	{#if icon}<IconButton
			{icon}
			aria-label={label}
			{tooltipDirection}
			{...attributes}
			bind:ref={getRef, setRef}
		/>{:else}<Button data-has-label="true" {...attributes} bind:ref={getRef, setRef}>
			{label}
		</Button>{/if}
</span>

<style>
	.TrailingAction {
		grid-area: trailingAction;

		/* if child is loading button */
		& > :global(*[data-loading-wrapper]) {
			height: 100%;
		}

		/* trailing action icon button */
		& :global(.TrailingActionButton) {
			border-start-start-radius: 0;
			border-end-start-radius: 0;
			height: 100%;

			/* Preserve width consistency when loading state is active for text buttons only */
			&:global([data-loading='true'][data-has-label='true']) {
				/* Double the left padding to compensate for missing right padding */
				padding-block: 0;
				padding-inline: calc(var(--base-size-12) * 2) 0;

				/* Position spinner at the end to align with IconButton */
				& :global([data-component='loadingSpinner']) {
					place-self: end;

					/* Match the IconButton spinner size */
					width: var(--control-medium-size, 2rem);
					height: var(--control-medium-size, 2rem);

					/* Ensure spinner is properly centered */
					display: flex;
					align-items: center;
					justify-content: center;
				}
			}
		}
	}
</style>
