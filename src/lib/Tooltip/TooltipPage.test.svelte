<!--
	A Tooltip around what `shown` names: a button, a link, a group of two buttons, or something that
	can't be used by itself, which holds the markup `inside`. `own` is what the element has beside what
	the tooltip gives it, and `over` what it has in place of that. `note` describes it as well, beside
	the tooltip. `before` is a height above it, `style` is that of a box around it, `after` a height
	below it there, and `popupStyle` the popup's.
-->
<script lang="ts">
	import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import { Tooltip } from './index.js';
	import type { TooltipProps, TooltipTriggerAttributes } from './types.js';

	let {
		shown = 'button',
		own = {},
		over = {},
		inside = 'Go',
		note,
		before = 0,
		after = 0,
		popupStyle,
		style,
		boxId,
		text = 'More',
		told,
		...rest
	}: Omit<TooltipProps, 'children' | 'style' | 'text' | 'ref'> & {
		shown?: 'button' | 'link' | 'group' | 'span' | 'none';
		own?: HTMLButtonAttributes;
		over?: HTMLAttributes<HTMLElement>;
		inside?: string;
		note?: string;
		before?: number;
		after?: number;
		popupStyle?: string;
		style?: string;
		boxId?: string;
		text?: string;
		told?: (ref: HTMLElement | null | undefined) => void;
	} = $props();

	let ref = $state<HTMLElement | null>();
	$effect(() => told?.(ref));
</script>

<div style:height="{before}px"></div>
<div id={boxId} {style}>
	<Tooltip {text} style={popupStyle} {...rest} bind:ref>
		{#snippet children(trigger: TooltipTriggerAttributes)}
			{#if shown === 'button' && note}
				<button {...own} {...trigger} aria-describedby="{note} {trigger['aria-describedby']}">
					Go
				</button>
			{:else if shown === 'button'}
				<button {...own} {...trigger} {...over}>Go<i>!</i></button>
			{:else if shown === 'link'}
				<a href="#there" {...trigger}>Go</a>
			{:else if shown === 'group'}
				<div role="group" {...trigger} {...over}>
					<span><button>One</button></span><button>Two</button>
				</div>
			{:else if shown === 'span'}
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- a test's own markup -->
				<span {...trigger} {...over}>{@html inside}</span>
			{/if}
		{/snippet}
	</Tooltip>
	<div style:height="{after}px"></div>
</div>
