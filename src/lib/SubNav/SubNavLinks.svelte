<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): SubNavLinks in
	packages/react/src/SubNav/SubNav.tsx, and its rule in SubNav.module.css, in
	github.com/primer/react.

	It departs from Primer only in that its ref is a bindable prop, where React forwards a ref, and
	its class is Links, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping
	class, which makes its rule one class more specific.
-->
<!--
	@component
	A group of a SubNav's links, joined in one row.
-->
<script lang="ts">
	import type { SubNavLinksProps } from './types.js';

	let { children, class: className, ref = $bindable(), ...rest }: SubNavLinksProps = $props();
</script>

<div bind:this={ref} class={[className, 'Links']} {...rest} data-component="SubNav.Links">
	{@render children?.()}
</div>

<style>
	.Links {
		display: flex;
	}
</style>
