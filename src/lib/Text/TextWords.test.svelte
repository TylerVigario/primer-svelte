<!--
	A Text holding a text node, as Primer's tests draw it, with the classes of Primer's
	Text.test.module.css on the page.
-->
<script lang="ts">
	import Text from './Text.svelte';
	import type { TextProps } from './types.js';

	let { text, ...props }: TextProps & { text?: string } = $props();
</script>

<Text {...props}>{text}</Text>

<style>
	:global {
		.BoldText {
			font-weight: var(--base-text-weight-semibold);
		}

		.NormalWeight {
			font-weight: var(--base-text-weight-normal);
		}

		.ItalicText {
			font-style: italic;
		}

		.NormalStyle {
			font-style: normal;
		}

		.MonoFont {
			font-family: var(--fontStack-monospace);
		}

		.LargeText {
			font-size: var(--text-title-size-large);
		}

		.ExtraLargeText {
			font-size: var(--base-size-96);
		}

		.SmallFont {
			font-size: var(--text-body-size-small);
		}

		.MediumFont {
			font-size: var(--text-body-size-large);
		}

		.CondensedLine {
			line-height: var(--text-body-lineHeight-medium);
		}

		.DefaultLine {
			line-height: var(--text-body-lineHeight-large);
		}

		.ResponsiveFont {
			font-size: var(--text-body-size-medium);
		}

		@media (min-width: 768px) {
			.ResponsiveFont {
				font-size: var(--text-body-size-large);
			}
		}

		.ResponsiveLine {
			line-height: var(--text-body-lineHeight-medium);
		}

		@media (min-width: 768px) {
			.ResponsiveLine {
				line-height: var(--text-body-lineHeight-large);
			}
		}
	}
</style>
