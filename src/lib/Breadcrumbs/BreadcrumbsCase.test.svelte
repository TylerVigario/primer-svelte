<!--
	Test page: a Breadcrumbs as a case has it, in a box of its width.
-->
<script lang="ts">
	import type { AnyComponent } from '../../testing/AnyComponent.js';
	import type { BreadcrumbsCase } from '../../testing/BreadcrumbsMarkup.js';
	import { Breadcrumbs } from './index.js';

	let { own, items, width = 800 }: BreadcrumbsCase = $props();

	// Their own types go, as a case may be of any props.
	const Any = Breadcrumbs as unknown as AnyComponent;
	const Item = Breadcrumbs.Item as unknown as AnyComponent;
</script>

<div style:width="{width}px">
	<Any {...own}>
		{#each items as { text, own: its } (text)}
			<Item {...its}>{text}</Item>
		{/each}
	</Any>
</div>
