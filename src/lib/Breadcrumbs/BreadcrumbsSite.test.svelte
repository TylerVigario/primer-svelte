<!--
	Test page: breadcrumbs of an app, whose crumbs and width change, with a link before and after them.
-->
<script lang="ts">
	import { Breadcrumbs } from './index.js';
	import type { BreadcrumbsItemProps, BreadcrumbsProps } from './types.js';

	let {
		names,
		labels = {},
		width = 1000,
		boxStyle = '',
		wide = 100,
		own,
		itemProps,
		onChoose
	}: {
		names: string[];
		/** The text of a crumb that isn't its name. */
		labels?: Record<string, string>;
		/** The width of the box around it, in pixels. */
		width?: number;
		/** The other styles of that box. */
		boxStyle?: string;
		/** The width of each crumb in pixels, or 0 for that of its text. */
		wide?: number;
		own?: Omit<BreadcrumbsProps, 'children'>;
		itemProps?: (name: string) => Omit<BreadcrumbsItemProps, 'as' | 'ref' | 'children'>;
		onChoose?: (name: string, event: Event) => void;
	} = $props();
</script>

<a href="#before">before</a>
<div data-testid="box" style="width: {width}px; {boxStyle}">
	<Breadcrumbs overflow="menu" {...own}>
		{#each names as name, index (name)}
			<Breadcrumbs.Item
				href="#{name}"
				selected={index === names.length - 1}
				style={wide ? `width: ${wide}px` : undefined}
				onclick={(event: MouseEvent) => {
					event.preventDefault();
					onChoose?.(name, event);
				}}
				{...itemProps?.(name)}
			>
				{labels[name] ?? name}
			</Breadcrumbs.Item>
		{/each}
	</Breadcrumbs>
</div>
<a href="#after">after</a>
