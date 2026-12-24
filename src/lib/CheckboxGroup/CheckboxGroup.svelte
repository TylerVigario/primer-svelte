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
	- it takes a value, the list of the checked checkboxes' values, which can be bound with
	  `bind:value`, where Primer's has none, as React has no two-way binding. Each click hands the
	  binding a new list before onchange runs, and so does a form's reset, and an unset binding takes
	  the checkboxes checked when it is drawn. While the app gives it a value, it checks the
	  checkboxes whose values are in it, unchecks the rest, and gives onchange that list. While it
	  has none, or one it took itself, each checkbox keeps its own checked, as in Primer.
-->
<!--
	@component
	A group of checkboxes, of which any may be checked. Its `label` holds a `CheckboxGroup.Label`,
	its `caption` a `CheckboxGroup.Caption` and its `validation` a `CheckboxGroup.Validation`.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { ChangeEventHandler } from 'svelte/elements';
	import { SvelteSet } from 'svelte/reactivity';
	import CheckboxOrRadioGroup from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroup.svelte';
	import { setCheckboxGroupContext } from './CheckboxGroupContext.js';
	import type { CheckboxGroupProps } from './types.js';

	let { children, disabled, onchange, value = $bindable(), ...rest }: CheckboxGroupProps = $props();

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

	// The inputs of the checkboxes in the group.
	const checkboxes = new SvelteSet<HTMLInputElement>();

	// The value the group last handed its binding itself while it didn't check its checkboxes, which
	// leaves them as they are.
	let taken: string[] | undefined;

	// Whether a checkbox has changed while the group checked its checkboxes. Primer's list doesn't
	// follow what the app checks through the value, so onchange gives the value from then on.
	let givesValue = false;

	// Whether the group checks its checkboxes by its value: while the app gives it one.
	const checksCheckboxes = $derived.by(() => {
		if (taken && value && sameValues(taken, value)) return false;
		taken = undefined;
		return value !== undefined;
	});

	// By their contents, as a list bound to an app's $state comes back as a proxy of it.
	function sameValues(a: string[], b: string[]) {
		return a.length === b.length && a.every((item, i) => item === b[i]);
	}

	function take(next: string[]) {
		if (!checksCheckboxes) taken = [...next];
		value = next;
	}

	// The values of the checkboxes checked now.
	function chosen() {
		return [...checkboxes].filter((checkbox) => checkbox.checked).map((checkbox) => checkbox.value);
	}

	setCheckboxGroupContext({
		get disabled() {
			return disabled;
		},
		get value() {
			return value;
		},
		get checksCheckboxes() {
			return checksCheckboxes;
		},
		checkbox: (input) => {
			checkboxes.add(input);
			return () => checkboxes.delete(input);
		},
		select: (changed, checked) => {
			if (value === undefined) {
				// Until it is drawn, onMount takes what the checkboxes start on.
				if (drawn) take(chosen());
			} else if (value.includes(changed) !== checked) {
				take(checked ? [...value, changed] : value.filter((item) => item !== changed));
			}
		},
		onchange: (e) => {
			if (checksCheckboxes) givesValue = true;
			if (onchange) {
				updateSelectedCheckboxes(e);
				onchange(givesValue && value ? [...value] : selectedCheckboxValues, e);
			}
		},
		addStartingValue: (value) => {
			if (!drawn) selectedCheckboxValues = [...selectedCheckboxValues, value];
		}
	});

	onMount(() => {
		drawn = true;
		if (value === undefined) take(chosen());
	});
</script>

<CheckboxOrRadioGroup {disabled} data-component="CheckboxGroup" {...rest} {children} />
