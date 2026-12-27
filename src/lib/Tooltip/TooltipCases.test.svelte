<!-- A tooltip as a case of src/testing/TooltipMarkup.ts describes it. -->
<script lang="ts">
	import type { TooltipCase } from '../../testing/TooltipMarkup.js';
	import { Tooltip } from './index.js';

	let { drawn }: { drawn: TooltipCase } = $props();
</script>

{#if 'tooltip' in drawn}<Tooltip {...drawn.tooltip}>
		{#snippet children(trigger)}<button type="button" {...trigger}>Go</button>{/snippet}
	</Tooltip>{:else}<Tooltip.Root {...drawn.root}>
		<Tooltip.Trigger {...drawn.trigger}>Go</Tooltip.Trigger><Tooltip.Popup {...drawn.popup}>
			{drawn.text ?? 'More'}
		</Tooltip.Popup>
	</Tooltip.Root>{/if}
