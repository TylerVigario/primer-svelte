<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): SubNav in
	packages/react/src/SubNav/SubNav.tsx, and its rules in SubNav.module.css, in
	github.com/primer/react.

	It leaves out:
	- align and full, which Primer's types take and which do nothing. Primer/react pull request 9114,
	  not yet merged, gives them their effect.
	- Primer's `__SLOT__` marker, by which other components of Primer's find it among their children.

	It departs from Primer only in that:
	- its spaces follow the text's direction. Primer's are always on the left.
	- its actions are a snippet, where Primer's are a node.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are SubNav, Body and Actions, where Primer's CSS modules give them hashed names
	  beside SubNav, SubNav-body and SubNav-actions, and Svelte adds its scoping class, which makes
	  each rule one class more specific.
-->
<!--
	@component
	Navigation between the sections of a page or of a part of a site, as a row of links.
-->
<script lang="ts">
	import type { SubNavProps } from './types.js';

	let {
		actions,
		class: className,
		children,
		label,
		ref = $bindable(),
		...rest
	}: SubNavProps = $props();
</script>

<nav
	bind:this={ref}
	class={[className, 'SubNav']}
	aria-label={label}
	{...rest}
	data-component="SubNav"
>
	<div class="SubNav-body Body">{@render children?.()}</div>
	{#if actions}<div class="SubNav-actions Actions">{@render actions()}</div>{/if}
</nav>

<style>
	.SubNav {
		display: flex;
		justify-content: space-between;
	}

	.Body {
		display: flex;
		margin-bottom: -1px;

		& > :global(*) {
			margin-inline-start: var(--base-size-8);
		}

		& > :global(*:first-child) {
			margin-inline-start: 0;
		}
	}

	.Actions {
		align-self: center;
	}
</style>
