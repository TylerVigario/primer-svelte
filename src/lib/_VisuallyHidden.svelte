<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/_VisuallyHidden.tsx
	and _VisuallyHidden.module.css, in github.com/primer/react.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer only in that its class is InternalVisuallyHidden, where Primer's CSS
	modules give it a hashed name, and Svelte adds its scoping class, which makes its rule one class
	more specific.
-->
<!--
	@component
	Primer's own hidden text, for its components: hidden from sight but not from screen readers,
	unless `isVisible`. Unlike the exported VisuallyHidden, it stays hidden while it has focus.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		isVisible,
		children,
		as = 'span',
		class: className,
		...rest
	}: HTMLAttributes<HTMLElement> & {
		/** Shows it, where it is otherwise hidden from sight. */
		isVisible?: boolean;
		/** The element drawn: a span unless another is named. */
		as?: keyof HTMLElementTagNameMap;
		children?: Snippet;
	} = $props();
</script>

<svelte:element this={as} class={[className, { InternalVisuallyHidden: !isVisible }]} {...rest}>
	{@render children?.()}
</svelte:element>

<style>
	.InternalVisuallyHidden {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border-width: 0;
	}
</style>
