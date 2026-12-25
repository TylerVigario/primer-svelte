<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/BranchName/BranchName.tsx and BranchName.module.css, in github.com/primer/react.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer only in that:
	- drawn as a button, it has no border, as a Link drawn as one has none. Primer's keeps the
	  browser's own, a raised edge 2 pixels wide.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is BranchName, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	The name of a branch, as a link to it, or as any other element.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'a'">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { LinkElement } from '../Link/types.js';
	import type { BranchNameProps } from './types.js';

	let {
		as,
		class: className,
		children,
		ref = $bindable(),
		...rest
	}: BranchNameProps<As> = $props();

	// Inside BranchName, the attributes of the element it draws are any element's, whose are of any type.
	const content = $derived(children as Snippet | undefined);
</script>

<svelte:element
	this={as ?? 'a'}
	{...rest}
	bind:this={() => ref, (drawn) => (ref = drawn as LinkElement<As>)}
	class={[className, 'BranchName']}
	data-component="BranchName"
>
	{@render content?.()}
</svelte:element>

<style>
	.BranchName {
		display: inline-block;
		padding: var(--base-size-2) var(--base-size-6);
		font-family: var(--fontStack-monospace);
		font-size: var(--text-body-size-small);
		color: var(--fgColor-link);
		text-decoration: none;
		background-color: var(--bgColor-accent-muted);
		border-radius: var(--borderRadius-medium);

		&:is(:not(a)) {
			color: var(--fgColor-muted);
		}
	}

	/* Primer's has no such rule. This one gives way to any class of the app's. */
	:where(button.BranchName) {
		border: 0;
	}
</style>
