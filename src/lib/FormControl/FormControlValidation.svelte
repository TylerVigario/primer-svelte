<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/FormControl/_FormControlValidation.tsx, in github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, by which Primer's FormControl finds the message among
	its children.

	It departs from Primer only in that:
	- the FormControl's input doesn't take its variant: the input is drawn in the message's state
	  when `validationStatus` is written on it. A Svelte component can't read the props of the
	  message it is given.
	- given its own id, it tells its FormControl that id in the browser, so the input is described
	  by it once the page hydrates, where Primer's input points at an id that isn't drawn.
-->
<!--
	@component
	A FormControl's validation message, which the input is described by. Given to the FormControl
	as its `validation`.
-->
<script lang="ts">
	import InputValidation from '../internal/components/InputValidation.svelte';
	import { getFormControlContext } from './FormControlContext.js';
	import type { FormControlValidationProps } from './types.js';

	let { children, class: className, variant, id, style }: FormControlValidationProps = $props();

	const formControl = getFormControlContext() ?? {};

	$effect.pre(() => {
		if (!id) return;
		formControl.setOwnValidationMessageId?.(id);
		return () => formControl.setOwnValidationMessageId?.(undefined);
	});
</script>

<InputValidation
	class={className}
	validationStatus={variant}
	id={id || formControl.validationMessageId || ''}
	{style}
	data-component="FormControl.Validation"
>
	{@render children?.()}
</InputValidation>
