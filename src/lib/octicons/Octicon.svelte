<!--
	@component
	Draws an Octicon, as @primer/octicons-react's renderOcticon does. Each icon component, written
	by scripts/octicons.ts, passes its name and its drawings.
-->
<script module lang="ts">
	import type { Drawings, IconProps } from './types.js';

	const sizes = { small: 16, medium: 32, large: 64 };

	// The largest natural height no taller than the height asked for, or else the smallest.
	function closestNaturalHeight(naturalHeights: number[], height: number) {
		return naturalHeights.reduce(
			(closest, naturalHeight) => (naturalHeight <= height ? naturalHeight : closest),
			naturalHeights[0]
		);
	}
</script>

<script lang="ts">
	let {
		name,
		drawings,
		'aria-hidden': ariaHidden,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledby,
		tabindex,
		class: className,
		fill = 'currentColor',
		size = 16,
		verticalAlign = 'text-bottom',
		title,
		style,
		ref = $bindable(null),
		...rest
	}: IconProps & { name: string; drawings: Drawings } = $props();

	const height = $derived(typeof size === 'number' ? size : sizes[size]);
	const naturalHeight = $derived(closestNaturalHeight(Object.keys(drawings).map(Number), height));
	const drawing = $derived(drawings[naturalHeight]);
	const width = $derived(height * (drawing.width / naturalHeight));
	const labelled = $derived(ariaLabel || ariaLabelledby);
	const hidden = $derived(ariaHidden === undefined ? (labelled ? undefined : 'true') : ariaHidden);
</script>

<!-- Primer leaves an icon's tabindex to whoever places it, and sets focusable to match. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<svg
	bind:this={ref}
	data-component="Octicon"
	{...rest}
	aria-hidden={hidden}
	{tabindex}
	focusable={tabindex != null && tabindex >= 0 ? 'true' : 'false'}
	aria-label={ariaLabel}
	aria-labelledby={ariaLabelledby}
	class={['octicon', `octicon-${name}`, className]}
	role={labelled && hidden !== 'true' ? 'img' : undefined}
	viewBox="0 0 {drawing.width} {naturalHeight}"
	{width}
	{height}
	{fill}
	display="inline-block"
	overflow="visible"
	style="vertical-align: {verticalAlign};{style ? ` ${style}` : ''}"
>
	{#if title}<title>{title}</title>{/if}
	{#each drawing.paths as path, index (index)}
		<path {...path} />
	{/each}
</svg>
