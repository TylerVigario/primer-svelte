<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/RadioGroup/RadioGroup.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- it takes its label, caption and validation message as the snippets `label`, `caption` and
	  `validation`, as CheckboxOrRadioGroup does, and its onChange is onchange, as Svelte names its
	  handlers.
	- it takes a value, the chosen radio's or null for none, which can be bound with `bind:value`,
	  where Primer's has none, as React has no two-way binding. Each choice hands its value to the
	  binding before onchange runs, and so does a form's reset, and an unset binding takes the radio
	  checked when it is drawn. While the app gives it a value, it checks the radio of that value
	  and unchecks the rest, but it takes a radio chosen before the page hydrated, as Svelte's own
	  bindings do. While it has none, or one it took itself, each radio keeps its own checked, as in
	  Primer.
-->
<!--
	@component
	A group of radios, of which one may be chosen. Its `label` holds a `RadioGroup.Label`, its
	`caption` a `RadioGroup.Caption` and its `validation` a `RadioGroup.Validation`.
-->
<script lang="ts">
	import { BROWSER } from 'esm-env';
	import { onMount } from 'svelte';
	import type { ChangeEventHandler } from 'svelte/elements';
	import { SvelteSet } from 'svelte/reactivity';
	import CheckboxOrRadioGroup from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroup.svelte';
	import { setRadioGroupContext } from './RadioGroupContext.js';
	import type { RadioGroupProps } from './types.js';

	let {
		children,
		disabled,
		onchange,
		name,
		value = $bindable(),
		...rest
	}: RadioGroupProps = $props();

	let selectedRadioValue: string | null = null;

	const updateSelectedCheckboxes: ChangeEventHandler<HTMLInputElement> = (e) => {
		const { value, checked } = e.currentTarget;

		if (checked) {
			selectedRadioValue = value;
			return;
		}
	};

	// The inputs of the radios in the group.
	const radios = new SvelteSet<HTMLInputElement>();

	// The value the group last handed its binding itself while it didn't check its radios, which
	// leaves them as they are.
	let taken: { value: string | null } | undefined;

	// Whether the group checks its radios by its value: while the app gives it one.
	const checksRadios = $derived.by(() => {
		if (taken && taken.value === value) return false;
		taken = undefined;
		return value !== undefined;
	});

	function take(next: string | null) {
		if (!checksRadios) taken = { value: next };
		value = next;
	}

	// Whether the group is drawn. Until it is, a group with a value leaves its inputs in the browser
	// as they are, so it can tell which one was chosen before the page hydrated.
	let drawn = $state(!BROWSER);

	// The value of the radio checked now, or null for none.
	function chosen() {
		for (const radio of radios) if (radio.checked) return radio.value;
		return null;
	}

	// Takes a radio checked by a choice, not by the server's markup or its defaultChecked, which both
	// set the input's own defaultChecked.
	function takeEarlyChoice() {
		for (const radio of radios) if (radio.checked && !radio.defaultChecked) take(radio.value);
	}

	onMount(() => {
		if (value === undefined) take(chosen());
		else takeEarlyChoice();
		drawn = true;
	});

	function handleReset(event: Event) {
		const form = event.target;
		if (![...radios].some((radio) => radio.form === form)) return;
		// The form puts its inputs back once the reset event has run its course.
		queueMicrotask(() => {
			if (!event.defaultPrevented) take(chosen());
		});
	}

	setRadioGroupContext({
		get disabled() {
			return disabled;
		},
		get name() {
			return name;
		},
		get value() {
			return value;
		},
		get checksRadios() {
			return checksRadios;
		},
		get drawn() {
			return drawn;
		},
		radio: (input) => {
			radios.add(input);
			return () => radios.delete(input);
		},
		onchange: (e) => {
			if (e.currentTarget.checked) take(e.currentTarget.value);
			if (onchange) {
				updateSelectedCheckboxes(e);
				onchange(selectedRadioValue, e);
			}
		}
	});
</script>

<svelte:document onresetcapture={handleReset} />

<CheckboxOrRadioGroup {disabled} data-component="RadioGroup" {...rest} {children} />
