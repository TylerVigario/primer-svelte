<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupLabel.tsx, with
	its rule from CheckboxOrRadioGroup.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- the rule for RadioGroupLabel, the span it has _VisuallyHidden draw, is in CheckboxOrRadioGroup's
	  stylesheet, scoped to the group's legend, as Svelte drops a rule for an element another
	  component draws.
	- its classes are RadioGroupLabel and GroupLabelChildren, where Primer's CSS modules give them
	  hashed names, and Svelte adds its scoping class to GroupLabelChildren, which makes its rule
	  one class more specific.
-->
<!--
	@component
	A group's label, which the group draws in its legend. Given to the group as its `label`.
-->
<script lang="ts">
	import VisuallyHidden from '../../../_VisuallyHidden.svelte';
	import Stack from '../../../Stack/Stack.svelte';
	import { getCheckboxOrRadioGroupContext } from './CheckboxOrRadioGroupContext.js';
	import type { CheckboxOrRadioGroupLabelProps } from './types.js';

	let {
		children,
		class: className,
		visuallyHidden = false
	}: CheckboxOrRadioGroupLabelProps = $props();

	const group = getCheckboxOrRadioGroupContext();
</script>

<VisuallyHidden
	class={[className, 'RadioGroupLabel']}
	isVisible={!visuallyHidden}
	title={group.required ? 'required field' : undefined}
	data-label-disabled={group.disabled ? '' : undefined}
	data-component={group.parentName ? `${group.parentName}.Label` : undefined}
>
	{#if group.required}
		<!-- No whitespace between the two, which Svelte would keep as a space. -->
		<!-- prettier-ignore -->
		<Stack direction="horizontal" gap="none"><div class="GroupLabelChildren">{@render children?.()}</div><span>*</span></Stack>
	{:else}
		{@render children?.()}
	{/if}
</VisuallyHidden>

<style>
	.GroupLabelChildren {
		margin-right: var(--base-size-8);
	}
</style>
