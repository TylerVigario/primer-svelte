<!--
	Ported from @primer/octicons-react 19.43.1 (MIT, see LICENSE-OCTICONS):
	lib/octicons_react/src/renderOcticon.tsx, in github.com/primer/octicons.

	It leaves out nothing.

	It departs from Primer where a Content Security Policy or Svelte needs it to:
	- verticalAlign is set by the stylesheet below, not by a style attribute, which a Content
	  Security Policy may refuse. So it takes the five values the stylesheet sets, the five that
	  Primer's OcticonProps names, rather than any CSS value.
	- Svelte adds its scoping class to the svg, beside octicon and octicon-<name>.
	- ref is a bindable prop, where React forwards a ref, and class and tabindex take their HTML
	  names.
	- An icon passes its drawings as lists of attributes, which this draws as paths, where a React
	  icon passes ready-made elements.
-->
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
	data-vertical-align={verticalAlign}
>
	{#if title}<title>{title}</title>{/if}
	{#each drawing.paths as path, index (index)}
		<path {...path} />
	{/each}
</svg>

<style>
	/*
	 * Primer React sets vertical-align in a style attribute. A Content Security Policy that admits
	 * no inline styles refuses that attribute, and the icon loses its alignment. vertical-align
	 * isn't one of SVG's presentation attributes, as display and overflow are, so it is set here,
	 * in the component's stylesheet, for each value verticalAlign takes.
	 */
	svg[data-vertical-align='middle'] {
		vertical-align: middle;
	}
	svg[data-vertical-align='text-bottom'] {
		vertical-align: text-bottom;
	}
	svg[data-vertical-align='text-top'] {
		vertical-align: text-top;
	}
	svg[data-vertical-align='top'] {
		vertical-align: top;
	}
	svg[data-vertical-align='unset'] {
		vertical-align: unset;
	}
</style>
