<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/FormControl/FormControlLabel.tsx, in github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, by which Primer's FormControl finds the label among its
	children, and the case where its FormControl holds a SelectPanel, which isn't ported.

	It departs from Primer in nothing.
-->
<!--
	@component
	A FormControl's label, for its input. Given to the FormControl as its `label`.
-->
<script lang="ts">
	import InputLabel from '../internal/components/InputLabel.svelte';
	import { getFormControlContext } from './FormControlContext.js';
	import type { FormControlLabelProps } from './types.js';

	let {
		as,
		children,
		htmlFor,
		id,
		visuallyHidden,
		requiredIndicator = true,
		requiredText,
		class: className,
		...rest
	}: FormControlLabelProps = $props();

	const formControl = getFormControlContext() ?? {};
	const resolvedId = $derived(id ?? formControl.labelId);
	// A legend or a span labels no input by `for`.
	const resolvedFor = $derived(
		as === 'legend' || as === 'span' ? undefined : htmlFor || formControl.id
	);
</script>

<InputLabel
	{as}
	id={resolvedId}
	class={className}
	{visuallyHidden}
	htmlFor={resolvedFor}
	required={formControl.required}
	{requiredText}
	{requiredIndicator}
	disabled={formControl.disabled}
	{...rest}
	data-component="FormControl.Label"
>
	{@render children?.()}
</InputLabel>
