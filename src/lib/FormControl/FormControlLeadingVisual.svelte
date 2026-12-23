<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/FormControl/FormControlLeadingVisual.tsx and
	FormControlLeadingVisual.module.css, in github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, by which Primer's FormControl finds the visual among
	its children.

	It departs from Primer only in that:
	- the rule for what it holds, which the app draws, reaches past Svelte's scoping, anchored to its
	  own div. Svelte drops a rule for an element another component draws.
	- its class is LeadingVisual, where Primer's CSS modules give it a hashed name, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	An icon or other visual beside a FormControl's checkbox or radio. Given to the FormControl as its
	`leadingVisual`.
-->
<script lang="ts">
	import { getFormControlContext } from './FormControlContext.js';
	import type { FormControlLeadingVisualProps } from './types.js';

	let { children, style }: FormControlLeadingVisualProps = $props();

	const formControl = getFormControlContext() ?? {};
</script>

<div
	class="LeadingVisual"
	data-control-disabled={formControl.disabled ? '' : undefined}
	{style}
	data-has-caption={formControl.captionId ? '' : undefined}
	data-component="FormControl.LeadingVisual"
>
	{@render children?.()}
</div>

<style>
	.LeadingVisual {
		--leadingVisual-size: 16px;

		color: var(--fgColor-default);
		display: flex;
		align-items: center;

		&:where([data-control-disabled]) {
			color: var(--control-fgColor-disabled);
		}

		& > :global(*) {
			min-width: var(--leadingVisual-size);
			min-height: var(--leadingVisual-size);
			fill: currentColor;
		}

		&:where([data-has-caption]) {
			--leadingVisual-size: 24px;
		}
	}
</style>
