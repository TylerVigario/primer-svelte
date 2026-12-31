<!-- Test helper: an app's own item, which knows by itself whether it is the current one. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { where } from '../../testing/where.svelte.js';
	import { NavList } from './index.js';

	let { href, children }: { href: string; children: Snippet } = $props();
</script>

<NavList.Item {href} aria-current={where.path === href ? 'page' : undefined}>
	{@render children()}
</NavList.Item>
