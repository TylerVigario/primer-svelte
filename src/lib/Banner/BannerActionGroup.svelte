<!--
	Not Primer's. It draws nothing of its own, and tells the actions in it which of the Banner's two groups
	they are in.
-->
<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import {
		setBannerActionGroupContext,
		type BannerActionGroupContext
	} from './BannerContext.svelte.js';

	let { name, actions, children }: BannerActionGroupContext & { children: Snippet } = $props();

	// Neither changes.
	setBannerActionGroupContext(untrack(() => ({ name, actions })));
</script>

{@render children()}
