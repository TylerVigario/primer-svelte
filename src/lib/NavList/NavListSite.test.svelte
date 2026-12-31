<!--
	Test page: a site's menu, whose links are components of the app's. Its `note` is in the props of its
	sections, which are new ones each time it changes.
-->
<script lang="ts">
	import { NavList } from './index.js';
	import OwnLink from './NavListOwnLink.test.svelte';

	let {
		open = $bindable(),
		note = '',
		drinks = true
	}: { open?: boolean; note?: string; drinks?: boolean } = $props();
</script>

<output>{open}</output>
<button onclick={() => (open = !open)}>The app's</button>
<NavList aria-label="Main">
	<OwnLink href="/">Home {note}</OwnLink>
	<NavList.Item {...{ title: note }} bind:open>
		Foods
		{#snippet subNav()}
			<NavList.SubNav>
				<OwnLink href="/foods">List</OwnLink>
				{#if drinks}
					<NavList.Item {...{ title: note }}>
						Drinks
						{#snippet subNav()}
							<NavList.SubNav><OwnLink href="/tea">Tea</OwnLink></NavList.SubNav>
						{/snippet}
					</NavList.Item>
				{/if}
			</NavList.SubNav>
		{/snippet}
	</NavList.Item>
	<NavList.Item {...{ title: note }}>
		Setup
		{#snippet subNav()}
			<NavList.SubNav>
				<OwnLink href="/people">People</OwnLink>
				<OwnLink href="/site">Site</OwnLink>
			</NavList.SubNav>
		{/snippet}
	</NavList.Item>
</NavList>
