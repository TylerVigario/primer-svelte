<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupValidation.tsx,
	in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that it also draws the hidden copy of itself in its group's
	legend, where Primer's group draws that copy from its children: a Svelte component can't read
	another's children.
-->
<!--
	@component
	A group's validation message, which the group draws under itself, and in its legend for screen
	readers. Given to the group as its `validation`.
-->
<script lang="ts">
	import VisuallyHidden from '../../../_VisuallyHidden.svelte';
	import InputValidation from '../InputValidation.svelte';
	import { getCheckboxOrRadioGroupContext, isLegendCopy } from './CheckboxOrRadioGroupContext.js';
	import type { CheckboxOrRadioGroupValidationProps } from './types.js';

	let { children, variant }: CheckboxOrRadioGroupValidationProps = $props();

	const group = getCheckboxOrRadioGroupContext();
	const legendCopy = isLegendCopy();
</script>

{#if legendCopy}
	{#if children}
		<VisuallyHidden>{@render children()}</VisuallyHidden>
	{/if}
{:else}
	<InputValidation
		validationStatus={variant}
		id={group.validationMessageId ?? ''}
		data-component={group.parentName ? `${group.parentName}.Validation` : undefined}
	>
		{@render children?.()}
	</InputValidation>
{/if}
