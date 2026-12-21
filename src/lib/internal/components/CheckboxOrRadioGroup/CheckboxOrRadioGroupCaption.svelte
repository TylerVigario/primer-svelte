<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupCaption.tsx, with
	its rule from CheckboxOrRadioGroup.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that its rule is in CheckboxOrRadioGroup's stylesheet, scoped to
	the group's fieldset, as Svelte drops a rule for an element another component draws, and its
	class is CheckboxOrRadioGroupCaption, where Primer's CSS modules give it a hashed name.
-->
<!--
	@component
	A caption under a group's label. Given to the group as its `caption`.
-->
<script lang="ts">
	import Text from '../../../Text/Text.svelte';
	import { getCheckboxOrRadioGroupContext } from './CheckboxOrRadioGroupContext.js';
	import type { CheckboxOrRadioGroupCaptionProps } from './types.js';

	let { class: className, children }: CheckboxOrRadioGroupCaptionProps = $props();

	const group = getCheckboxOrRadioGroupContext();
</script>

<Text
	class={[className, 'CheckboxOrRadioGroupCaption']}
	id={group.captionId}
	data-component={group.parentName ? `${group.parentName}.Caption` : undefined}
>
	{@render children?.()}
</Text>
