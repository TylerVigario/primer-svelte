<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/VisuallyHidden/VisuallyHidden.tsx and VisuallyHidden.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that Svelte adds its scoping class to the span.
-->
<!--
	@component
	Hides what it holds from sight but not from screen readers, as an `sr-only` class does. It shows
	again while it, or anything in it, has focus.

	See https://www.scottohara.me/blog/2023/03/21/visually-hidden-hack.html
-->
<script lang="ts">
	import type { VisuallyHiddenProps } from './types.js';

	let { class: className, children, ...rest }: VisuallyHiddenProps = $props();
</script>

<span class={[className, 'VisuallyHidden']} {...rest}>{@render children?.()}</span>

<style>
	.VisuallyHidden:not(:focus):not(:active):not(:focus-within) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		white-space: nowrap;
		clip-path: inset(50%);
	}
</style>
