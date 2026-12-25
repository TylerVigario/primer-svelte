<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): SubNavLink in
	packages/react/src/SubNav/SubNav.tsx, and its rules in SubNav.module.css, in
	github.com/primer/react.

	It leaves out `to`, which is for a router's link component. Primer's draws an a, to which it does
	nothing, and SvelteKit's links are as with their href. It also leaves out Primer's `__SLOT__`
	marker, as SubNav does.

	It departs from Primer only in that:
	- its borders and corners follow the text's direction. Primer's first link is always rounded on
	  the left, and its last on the right, so in right-to-left text they are rounded where they meet
	  the next link, and the left end has no border.
	- in forced colors, such as a Windows contrast theme, a selected link has the system's colors for
	  what is selected. Primer's looks like the other links there.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Link, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping
	  class, which makes each rule one class more specific.
-->
<!--
	@component
	One of a SubNav's links, which is `selected` when it is to the current page.
-->
<script lang="ts">
	import type { SubNavLinkProps } from './types.js';

	let {
		children,
		class: className,
		selected,
		ref = $bindable(),
		...rest
	}: SubNavLinkProps = $props();
</script>

<a
	bind:this={ref}
	class={[className, 'Link']}
	data-selected={selected}
	aria-current={selected}
	{...rest}
	data-component="SubNav.Link"
>
	{@render children?.()}
</a>

<style>
	.Link {
		display: flex;
		min-height: 34px; /* custom values for SubNav */
		padding-right: var(--base-size-16);
		padding-left: var(--base-size-16);
		font-size: var(--text-body-size-medium);
		font-weight: var(--base-text-weight-medium);
		line-height: 20px; /* custom values for SubNav */
		color: var(--fgColor-default);
		text-align: center;
		text-decoration: none;
		border-top: var(--borderWidth-thin) solid var(--borderColor-default);
		border-inline-end: var(--borderWidth-thin) solid var(--borderColor-default);
		border-bottom: var(--borderWidth-thin) solid var(--borderColor-default);
		align-items: center;

		&:first-of-type {
			border-inline-start: var(--borderWidth-thin) solid var(--borderColor-default);
			border-start-start-radius: var(--borderRadius-medium);
			border-end-start-radius: var(--borderRadius-medium);
		}

		&:last-of-type {
			border-start-end-radius: var(--borderRadius-medium);
			border-end-end-radius: var(--borderRadius-medium);
		}

		&:hover,
		&:focus {
			text-decoration: none;
			background-color: var(--bgColor-muted);
			transition: background-color 0.2s ease;
		}

		&:is([data-selected='true']) {
			color: var(--fgColor-onEmphasis);
			background-color: var(--bgColor-accent-emphasis);
			border-color: var(--bgColor-accent-emphasis);

			/*
			 * Primer's has no such rule. Forced colors replace the colors above. Left to adjust, the
			 * browser would also paint a backplate behind the text, over the background.
			 */
			@media (forced-colors: active) {
				color: HighlightText;
				background-color: Highlight;
				border-color: Highlight;
				forced-color-adjust: none;
			}
		}
	}
</style>
