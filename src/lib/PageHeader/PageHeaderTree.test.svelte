<!--
	A PageHeader, or one of its parts, drawn from a case in PageHeaderMarkup: the part, with the props
	given, and its children, each text or a part drawn the same way.
-->
<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import type { PageHeaderElement, PageHeaderPart } from '../../testing/PageHeaderMarkup.js';
	import { PageHeader } from './index.js';

	let { node }: { node: PageHeaderElement } = $props();

	function component(part: PageHeaderPart) {
		return (part === 'Root' ? PageHeader : PageHeader[part]) as Component<{ children?: Snippet }>;
	}

	function drawn([part, props, ...children]: PageHeaderElement) {
		return { Part: component(part), props, children };
	}
</script>

{#snippet tree({ Part, props, children }: ReturnType<typeof drawn>)}
	<Part {...props}>
		{#each children as child, index (index)}{#if typeof child === 'string'}{child}{:else}{@render tree(
					drawn(child)
				)}{/if}{/each}
	</Part>
{/snippet}

{@render tree(drawn(node))}
