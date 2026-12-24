<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/CounterLabel/CounterLabel.tsx and CounterLabel.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- while it holds nothing, it hides the copy for screen readers too, where Primer's hides only the
	  one that is seen, and screen readers read "()".
	- its ref is a bindable prop, where React forwards a ref.
	- its class is CounterLabel, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A count, such as how many items a tab holds. Screen readers read it in brackets after what it
	follows, as in "Issues (12)".
-->
<script lang="ts">
	import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.svelte';
	import type { CounterLabelProps } from './types.js';

	let {
		variant,
		scheme,
		class: className,
		children,
		'data-component': dataComponent,
		ref = $bindable(),
		...rest
	}: CounterLabelProps = $props();
</script>

<span
	bind:this={ref}
	aria-hidden="true"
	data-variant={variant || scheme || 'secondary'}
	{...rest}
	data-component={dataComponent ?? 'CounterLabel'}
	class={[className, 'CounterLabel']}
>
	{@render children?.()}
</span><VisuallyHidden>&nbsp;({@render children?.()})</VisuallyHidden>

<style>
	.CounterLabel {
		display: inline-block;
		padding: var(--base-size-2) var(--base-size-6);
		font-size: var(--text-body-size-small);
		font-weight: var(--base-text-weight-semibold);
		line-height: 1;
		border: var(--borderWidth-thin) solid var(--counter-borderColor);
		border-radius: 20px;

		&:where([data-variant='primary']) {
			color: var(--fgColor-onEmphasis);
			background-color: var(--bgColor-neutral-emphasis);
		}

		&:where([data-variant='secondary']) {
			color: var(--fgColor-default);
			background-color: var(--bgColor-neutral-muted);
		}

		&:where(:empty) {
			display: none;
		}

		/* Primer's leaves this copy, "()", to screen readers. */
		&:empty + :global(.VisuallyHidden) {
			display: none;
		}
	}
</style>
