<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/internal/components/ValidationAnimationContainer.tsx and
	ValidationAnimationContainer.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer where a Content Security Policy or Svelte needs it to:
	- The outer div's height and overflow are set by the stylesheet below, not by a style attribute,
	  which a Content Security Policy may refuse.
	- Its class is Animation, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class to both divs, which makes each rule one class more specific, and scopes the name
	  of the keyframes.
-->
<!--
	@component
	Slides and fades in what it holds when `show` turns true, and keeps it drawn until it has
	finished.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		show,
		children,
		...rest
	}: HTMLAttributes<HTMLDivElement> & { show?: boolean; children?: Snippet } = $props();

	// Whether it has been put away since it was last shown. It starts put away unless it is shown.
	// svelte-ignore state_referenced_locally
	let putAway = $state(!show);
	const shouldRender = $derived(show || !putAway);

	$effect.pre(() => {
		if (show) putAway = false;
	});

	function onanimationend() {
		if (!show) putAway = true;
	}
</script>

{#if shouldRender}
	<div {...rest}>
		<div data-show={show ? '' : undefined} {onanimationend} class="Animation">
			{@render children?.()}
		</div>
	</div>
{/if}

<style>
	/* Primer sets these two in the outer div's style attribute. */
	div:has(> .Animation) {
		height: auto;
		overflow: hidden;
	}

	div:has(> .Animation:not([data-show])) {
		height: 0;
	}

	.Animation:where([data-show]) {
		animation: 170ms fadeIn cubic-bezier(0.44, 0.74, 0.36, 1);

		@media (prefers-reduced-motion) {
			animation: none;
		}
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(-100%);
		}

		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
