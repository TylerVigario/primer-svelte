<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/BaseStyles.tsx
	and BaseStyles.module.css, in github.com/primer/react.

	It leaves out:
	- the focus-visible polyfill, and the .focus-visible class it sets, which Primer's focus rules
	  also accept. Browsers have matched :focus-visible themselves since 2022.
	- a component as `as`. Svelte draws an element by its name.

	It departs from Primer:
	- Its class is BaseStyles. Primer's CSS modules give it a hashed name.
	- Its default link style passes over a Link by its class, Link. Primer's passes over its own
	  components' links by the prefixes of their classes (prc-, Primer_Brand__), which this port's
	  components don't carry. Link's rules, as Primer's, have no specificity, so the default would
	  otherwise outrank them.
	- It holds the hover rule inside :where() as well, so a link styled by any class, a
	  component's or the page's, outranks it.
-->
<!--
	@component
	Primer's base styles, at the root of an app: the text, links and focus rules that Primer's
	components are drawn against. They take their colours and type from @primer/primitives, whose
	stylesheets the app imports.
-->
<script lang="ts">
	import type { BaseStylesProps } from './types.js';

	let { children, color, class: className, as = 'div', style, ...rest }: BaseStylesProps = $props();
</script>

<svelte:element
	this={as}
	data-component="BaseStyles"
	class={['BaseStyles', className]}
	data-portal-root="true"
	style:--BaseStyles-fgColor={color}
	{style}
	{...rest}
>
	{@render children?.()}
</svelte:element>

<style>
	:global {
		* {
			box-sizing: border-box;
		}

		body {
			margin: 0;
		}

		table {
			border-collapse: collapse;
		}

		[data-color-mode='light'] input {
			color-scheme: light;
		}

		[data-color-mode='dark'] input {
			color-scheme: dark;
		}

		@media (prefers-color-scheme: light) {
			[data-color-mode='auto'][data-light-theme*='light'] {
				color-scheme: light;
			}
		}

		@media (prefers-color-scheme: dark) {
			[data-color-mode='auto'][data-dark-theme*='dark'] {
				color-scheme: dark;
			}
		}

		[role='button']:focus:not(:focus-visible),
		[role='tabpanel'][tabindex='0']:focus:not(:focus-visible),
		button:focus:not(:focus-visible),
		summary:focus:not(:focus-visible),
		a:focus:not(:focus-visible) {
			outline: none;
			box-shadow: none;
		}

		[tabindex='0']:focus:not(:focus-visible),
		details-dialog:focus:not(:focus-visible) {
			outline: none;
		}

		.BaseStyles {
			font-family: var(--BaseStyles-fontFamily, var(--fontStack-system));
			line-height: var(--BaseStyles-lineHeight, 1.5);
			color: var(--BaseStyles-fgColor, var(--fgColor-default));

			/* Low-specificity default link styling */
			:where(a:not(.Link)) {
				color: var(--fgColor-accent, var(--color-accent-fg));
				text-decoration: none;
			}

			:where(a:not(.Link):hover) {
				text-decoration: underline;
			}
		}
	}
</style>
