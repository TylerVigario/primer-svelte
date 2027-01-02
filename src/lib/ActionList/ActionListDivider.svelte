<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/ActionList/Divider.tsx, and .Divider in ActionList.module.css, in
	github.com/primer/react.

	It leaves out nothing but Primer's `__SLOT__` marker, by which Primer's components find it among
	their children.

	It departs from Primer only in that:
	- it can be seen in forced colors, such as a Windows contrast theme (primer/react issue 9663).
	- it takes any attribute. Primer's drops all but its class and style (issue 8953).
	- its class is Divider, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping
	  class, which makes its rule one class more specific.
-->
<!--
	@component
	A line between items or groups. The first thing in a list isn't drawn if it is one.
-->
<script lang="ts">
	import type { ActionListDividerProps } from './types.js';

	let { class: className, ...rest }: ActionListDividerProps = $props();
</script>

<li
	{...rest}
	class={[className, 'Divider']}
	aria-hidden="true"
	data-component="ActionList.Divider"
></li>

<style>
	.Divider {
		display: block;
		height: var(--borderWidth-thin);
		padding: 0;
		margin-block-start: calc(var(--base-size-8) - var(--borderWidth-thin));
		margin-block-end: var(--base-size-8);
		list-style: none;
		background: var(--borderColor-muted);
		border: 0;

		@media (forced-colors: active) {
			background: CanvasText;
		}
	}
</style>
