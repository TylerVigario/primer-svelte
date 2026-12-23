<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/internal/components/InputLabel.tsx and InputLabel.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that its classes are Label and RequiredText, where Primer's CSS
	modules give them hashed names, and Svelte adds its scoping class, which makes each rule one
	class more specific.
-->
<!--
	@component
	A label, legend or span for an input, marked when the input is required or disabled, and
	visually hidden when asked.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	let {
		children,
		disabled,
		htmlFor,
		id,
		required,
		requiredText,
		requiredIndicator,
		visuallyHidden,
		as = 'label',
		class: className,
		...rest
	}: {
		disabled?: boolean;
		required?: boolean;
		requiredText?: string;
		requiredIndicator?: boolean;
		visuallyHidden?: boolean;
		id?: string;
		class?: ClassValue;
		/** Unset when `as` is 'legend' or 'span'. */
		htmlFor?: string;
		/**
		 * The label element can be changed to a 'legend' when it's being used to label a fieldset, or a 'span' when it's being used to label an element that is not a form input. For example: when using a FormControl to render a labeled SegmentedControl, the label should be a 'span'.
		 *
		 * @default 'label'
		 */
		as?: 'label' | 'legend' | 'span';
		children?: Snippet;
		[name: string]: unknown;
	} = $props();
</script>

<!-- No whitespace between the parts, which Svelte would keep as a space. -->
<!-- prettier-ignore -->
<svelte:element
	this={as}
	data-control-disabled={disabled ? '' : undefined}
	data-visually-hidden={visuallyHidden ? '' : undefined}
	for={htmlFor}
	{id}
	class={[className, 'Label']}
	{...rest}
>{#if required || requiredText}<span class="RequiredText"><span>{@render children?.()}</span><span aria-hidden={requiredIndicator ? undefined : true}>{requiredText ?? '*'}</span></span>{:else}{@render children?.()}{/if}</svelte:element>

<style>
	.Label {
		display: block;
		font-size: var(--text-body-size-medium);
		font-weight: var(--base-text-weight-semibold);
		color: var(--fgColor-default);
		cursor: pointer;
		align-self: flex-start;

		&:where([data-control-disabled]) {
			color: var(--control-fgColor-disabled);
			cursor: not-allowed;
		}

		&:where([data-visually-hidden]) {
			position: absolute;
			width: 1px;
			height: 1px;
			padding: 0;
			margin: -1px;
			overflow: hidden;
			clip: rect(0 0 0 0);
			white-space: nowrap;
			border: 0;
			clip-path: inset(50%);
		}
	}

	.RequiredText {
		display: flex;
		column-gap: var(--base-size-4);
	}
</style>
