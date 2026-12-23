<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/FormControl/FormControlCaption.tsx and FormControlCaption.module.css, in
	github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, by which Primer's FormControl finds the caption among
	its children.

	It departs from Primer only in that:
	- it draws the span that Primer has Text draw, with Text's class and the same attributes, so that
	  its stylesheet reaches it: Svelte drops a rule for an element another component draws.
	- its class is Caption, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes each rule one class more specific.
	- given its own id, it tells its FormControl that id in the browser, so the input is described
	  by it once the page hydrates, where Primer's input points at an id that isn't drawn.
-->
<!--
	@component
	A FormControl's caption, which the input is described by. Given to the FormControl as its
	`caption`.
-->
<script lang="ts">
	import { getFormControlContext } from './FormControlContext.js';
	import type { FormControlCaptionProps } from './types.js';

	let { id, children, class: className, style }: FormControlCaptionProps = $props();

	const formControl = getFormControlContext() ?? {};

	$effect.pre(() => {
		if (!id) return;
		formControl.setOwnCaptionId?.(id);
		return () => formControl.setOwnCaptionId?.(undefined);
	});
</script>

<span
	class={[className, 'Caption', 'Text']}
	data-component="FormControl.Caption"
	id={id ?? formControl.captionId}
	data-control-disabled={formControl.disabled ? '' : undefined}
	{style}
>
	{@render children?.()}
</span>

<style>
	.Caption {
		display: block;
		font-size: var(--text-body-size-small);
		color: var(--fgColor-muted);

		&:where([data-control-disabled]) {
			color: var(--control-fgColor-disabled);
		}
	}
</style>
