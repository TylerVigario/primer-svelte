<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/CheckboxGroup/CheckboxGroup.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- it takes its label, caption and validation message as the snippets `label`, `caption` and
	  `validation`, as CheckboxOrRadioGroup does, and its onChange is onchange, as Svelte names its
	  handlers.
	- the checkboxes that start checked give it their values, where Primer reads the props of each
	  Checkbox placed straight inside a FormControl placed straight inside it. So a checkbox that
	  starts checked inside a wrapper, or outside a FormControl, is among its selected values here
	  and not in Primer.
-->
<!--
	@component
	A group of checkboxes, of which any may be checked. Its `label` holds a `CheckboxGroup.Label`,
	its `caption` a `CheckboxGroup.Caption` and its `validation` a `CheckboxGroup.Validation`.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { ChangeEventHandler } from 'svelte/elements';
	import CheckboxOrRadioGroup from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroup.svelte';
	import { setCheckboxGroupContext } from './CheckboxGroupContext.js';
	import type { CheckboxGroupProps } from './types.js';

	let { children, disabled, onchange, ...rest }: CheckboxGroupProps = $props();

	let selectedCheckboxValues: string[] = [];
	// Primer counts the checkboxes that start checked on its first render only.
	let drawn = false;

	const updateSelectedCheckboxes: ChangeEventHandler<HTMLInputElement> = (e) => {
		const { value, checked } = e.currentTarget;
		if (checked) {
			selectedCheckboxValues = [...selectedCheckboxValues, value];
			return;
		}

		selectedCheckboxValues = selectedCheckboxValues.filter(
			(selectedValue) => selectedValue !== value
		);
	};

	setCheckboxGroupContext({
		get disabled() {
			return disabled;
		},
		onchange: (e) => {
			if (onchange) {
				updateSelectedCheckboxes(e);
				onchange(selectedCheckboxValues, e);
			}
		},
		addStartingValue: (value) => {
			if (!drawn) selectedCheckboxValues = [...selectedCheckboxValues, value];
		}
	});

	onMount(() => {
		drawn = true;
	});
</script>

<CheckboxOrRadioGroup {disabled} data-component="CheckboxGroup" {...rest} {children} />
