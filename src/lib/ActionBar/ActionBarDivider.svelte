<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): VerticalDivider in
	packages/react/src/ActionBar/ActionBar.tsx and its styles in ActionBar.module.css, in
	github.com/primer/react.

	It departs from Primer in that:
	- it can be seen in forced colors, such as a Windows contrast theme (primer/react issue 9663).
	- its class is Divider, where Primer's CSS modules give it a hashed name, and Svelte adds
	  its scoping class, which makes its rule one class more specific.
-->
<!--
	@component
	Separates the buttons before it from the ones after it, in an ActionBar and in its menu.
-->
<script lang="ts">
	import ActionListDivider from '../ActionList/ActionListDivider.svelte';
	import { useActionBarItem } from './useActionBarItem.svelte.js';

	const item = useActionBarItem('ActionBar.Divider', inMenu);
</script>

{#snippet inMenu()}<ActionListDivider />{/snippet}

<div
	data-component="ActionBar.VerticalDivider"
	aria-hidden="true"
	class="Divider"
	{...item.attributes}
></div>

<style>
	.Divider {
		&::before {
			display: block;
			width: var(--borderWidth-thin);
			height: var(--base-size-20);
			content: '';
			background: var(--borderColor-muted);
			margin-top: calc((var(--actionbar-height) - var(--base-size-20)) / 2);

			@media (forced-colors: active) {
				background: CanvasText;
			}
		}
	}
</style>
