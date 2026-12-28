<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): VisualContainer in
	packages/react/src/ActionList/Visuals.tsx, and its styles and those of what is drawn with it in
	ActionList.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that its classes are VisualWrap, LeadingAction, LeadingVisual and
	TrailingVisual, where Primer's CSS modules give them hashed names, and Svelte adds its scoping class,
	which makes each rule one class more specific.
-->
<!--
	@component
	What an item's visuals, and what shows that it is selected, are drawn in.
-->
<script lang="ts">
	import type { ActionListVisualProps } from './types.js';

	let { class: className, children, ...rest }: ActionListVisualProps = $props();
</script>

<span class={[className, 'VisualWrap']} {...rest}>{@render children?.()}</span>

<style>
	/* helper for grid alignment with multi-line content
	span wrapping svg or text */
	.VisualWrap {
		display: flex;
		min-width: max-content;
		min-height: var(--base-size-20);
		line-height: 20px;

		/* temporary until we fix line-height rounding in primitives */
		color: var(--fgColor-muted);
		pointer-events: none;
		fill: var(--fgColor-muted);
		align-items: center;

		&:global(.LeadingAction) {
			grid-area: leadingAction;
		}

		&:global(.LeadingVisual) {
			grid-area: leadingVisual;
		}

		&:global(.TrailingVisual) {
			grid-area: trailingVisual;
			font-size: var(--text-body-size-medium);
		}
	}
</style>
