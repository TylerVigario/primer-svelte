<!-- A SubNav as a case of src/testing/SubNavMarkup.ts describes it. -->
<script lang="ts">
	import type { SubNavCase } from '../../testing/SubNavMarkup.js';
	import { SubNav } from './index.js';

	let { nav = {}, group = {}, links = [], more, action }: SubNavCase = $props();
</script>

{#snippet items()}{#each links as [props, text] (text)}<SubNav.Link {...props}>
			{text}
		</SubNav.Link>{/each}{/snippet}
{#snippet button()}<button type="button">Act</button>{/snippet}

<SubNav {...nav} actions={action ? button : undefined}>
	{#if group === null}
		{@render items()}
	{:else if links.length > 0}
		<SubNav.Links {...group}>{@render items()}</SubNav.Links>
	{/if}
	{#if more}
		<b>More</b><SubNav.Links><SubNav.Link href="#c">C</SubNav.Link></SubNav.Links>
	{/if}
</SubNav>
