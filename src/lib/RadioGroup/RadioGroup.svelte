<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/RadioGroup/RadioGroup.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that it takes its label, caption and validation message as the
	snippets `label`, `caption` and `validation`, as CheckboxOrRadioGroup does, and its onChange is
	onchange, as Svelte names its handlers.
-->
<!--
	@component
	A group of radios, of which one may be chosen. Its `label` holds a `RadioGroup.Label`, its
	`caption` a `RadioGroup.Caption` and its `validation` a `RadioGroup.Validation`.
-->
<script lang="ts">
	import type { ChangeEventHandler } from 'svelte/elements';
	import CheckboxOrRadioGroup from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroup.svelte';
	import { setRadioGroupContext } from './RadioGroupContext.js';
	import type { RadioGroupProps } from './types.js';

	let { children, disabled, onchange, name, ...rest }: RadioGroupProps = $props();

	let selectedRadioValue: string | null = null;

	const updateSelectedCheckboxes: ChangeEventHandler<HTMLInputElement> = (e) => {
		const { value, checked } = e.currentTarget;

		if (checked) {
			selectedRadioValue = value;
			return;
		}
	};

	setRadioGroupContext({
		get disabled() {
			return disabled;
		},
		get name() {
			return name;
		},
		onchange: (e) => {
			if (onchange) {
				updateSelectedCheckboxes(e);
				onchange(selectedRadioValue, e);
			}
		}
	});
</script>

<CheckboxOrRadioGroup {disabled} data-component="RadioGroup" {...rest} {children} />
