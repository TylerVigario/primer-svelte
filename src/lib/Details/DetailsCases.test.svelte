<!-- A Details with the props given, one way, spread from a new object each time they change. -->
<script lang="ts">
	import type { DetailsCase } from '../../testing/DetailsMarkup.js';
	import { Details } from './index.js';

	let { given }: { given: DetailsCase } = $props();

	const parts = $derived.by(() => {
		const { summary, ...props } = given;
		return { summary, props };
	});
</script>

{#if parts.summary === undefined}
	<Details {...parts.props} />
{:else if parts.summary === 'native'}
	<Details {...parts.props}><summary>See</summary>Content</Details>
{:else}
	<Details {...parts.props}>
		<Details.Summary {...parts.summary}>See</Details.Summary>Content
	</Details>
{/if}
