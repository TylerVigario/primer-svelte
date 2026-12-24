<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Checkbox/Checkbox.tsx, Checkbox.module.css and shared.module.css, in
	github.com/primer/react, with the focusOutline mixin from
	packages/postcss-preset-primer/src/mixins/focusOutline.css written out where it is used.

	It leaves out Primer's `__SLOT__` marker, by which Primer's FormControl finds the checkbox among
	its children.

	It departs from Primer only in that:
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are Input and Checkbox, where Primer's CSS modules give them hashed names, and
	  Svelte adds its scoping class, which makes each rule one class more specific.
	- its checked can be bound with `bind:checked`, where Primer takes it one way, as React has no
	  two-way binding. A click leaves its indeterminate as the app gave it, as in Primer.
	- it updates aria-checked when checked or indeterminate changes, where Primer updates it each
	  time it renders.
	- when clicked while indeterminate, it unchecks the input again, where React puts Primer's input
	  back to its checked prop, false while indeterminate, after each change.
	- when it starts checked and has a value, it gives that value to the CheckboxGroup it is in,
	  where Primer's CheckboxGroup reads its children's props for it.
	- in a CheckboxGroup that checks its checkboxes by a value the app gives it, it is checked when
	  its value is in the group's, and is unchecked otherwise, and its own checked is neither read
	  nor changed, where Primer's CheckboxGroup has no value.
	- in a FormControl, it takes the id, disabled, required and aria-describedby that Primer's
	  FormControl hands it from the FormControl's context, and warns of what Primer's FormControl
	  warns of. It also warns when the FormControl's layout isn't horizontal. Its aria-describedby
	  lists its own ids first, then the FormControl's caption's, where Primer's FormControl drops
	  its own.
-->
<!--
	@component
	An accessible, native checkbox component
-->
<script lang="ts">
	import { getCheckboxGroupContext } from '../CheckboxGroup/CheckboxGroupContext.js';
	import {
		formControlInputProps,
		getFormControlContext,
		warnOfChoiceInput,
		warnOfOwnInputProps
	} from '../FormControl/FormControlContext.js';
	import type { CheckboxProps } from './types.js';

	let {
		checked = $bindable(),
		class: className,
		defaultChecked,
		indeterminate,
		disabled,
		onchange,
		required,
		validationStatus,
		value,
		'data-component': dataComponent,
		ref = $bindable(),
		...rest
	}: CheckboxProps = $props();

	// The element for this component's own use: an unbound ref is lost once the app spreads new props.
	let checkboxRef = $state<HTMLInputElement | null>();
	const checkboxGroupContext = getCheckboxGroupContext();
	const formControl = getFormControlContext();
	const fromFormControl = $derived(
		formControlInputProps(formControl, {
			id: rest.id ?? undefined,
			disabled,
			required,
			'aria-describedby': rest['aria-describedby'] ?? undefined
		})
	);

	$effect.pre(() => {
		if (!formControl) return;
		warnOfOwnInputProps({ id: rest.id, disabled, required });
		warnOfChoiceInput(formControl);
	});

	// Only the props it starts with, as Primer's CheckboxGroup reads them on its first render.
	// svelte-ignore state_referenced_locally
	if ((checked || defaultChecked) && value) checkboxGroupContext.addStartingValue?.(value);

	// A checkbox without a value has the value "on" in the DOM, which Primer's CheckboxGroup lists.
	const groupedValue = $derived(value ?? 'on');
	const isChecked = $derived(
		checkboxGroupContext.checksCheckboxes
			? checkboxGroupContext.value?.includes(groupedValue)
			: checked
	);

	// What the app or a click last made it, which it keeps while it is given no checked, as Primer's
	// does. Svelte drops what a click set checked to when the app spreads a new object of props.
	let lastChecked: CheckboxProps['checked'];

	function keptChecked() {
		if (checkboxGroupContext.checksCheckboxes) return isChecked;
		if (checked !== undefined) lastChecked = checked;
		return lastChecked;
	}

	// Runs on each click, before its change handler, and on its form's reset.
	function setChecked(next: CheckboxProps['checked']) {
		if (!checkboxGroupContext.checksCheckboxes) {
			lastChecked = next;
			checked = next;
		}
		checkboxGroupContext.select?.(groupedValue, next ?? false);
	}

	const handleOnChange: CheckboxProps['onchange'] = (event) => {
		checkboxGroupContext.onchange?.(event);
		onchange?.(event);

		if (indeterminate && checkboxRef) {
			checkboxRef.indeterminate = true;
			checkboxRef.setAttribute('aria-checked', 'mixed');
			// As React puts Primer's input back to its checked prop, false while indeterminate.
			checkboxRef.checked = false;
		}
	};

	// Primer's layout effect, which runs when indeterminate or checked changes.
	$effect(() => {
		void isChecked;
		if (checkboxRef) {
			checkboxRef.indeterminate = indeterminate || false;
		}
	});

	$effect(() => {
		void isChecked;
		const checkbox = checkboxRef;
		if (!checkbox) {
			return;
		}

		if (indeterminate) {
			checkbox.setAttribute('aria-checked', 'mixed');
		} else {
			checkbox.setAttribute('aria-checked', checkbox.checked ? 'true' : 'false');
		}
	});
</script>

<input
	type="checkbox"
	disabled={fromFormControl.disabled}
	bind:this={
		() => checkboxRef,
		(drawn) => {
			checkboxRef = drawn;
			ref = drawn;
		}
	}
	bind:checked={
		() => {
			const kept = keptChecked();
			return indeterminate ? false : kept;
		},
		setChecked
	}
	{@attach checkboxGroupContext.checkbox}
	{defaultChecked}
	required={fromFormControl.required}
	aria-required={fromFormControl.required ? 'true' : 'false'}
	aria-invalid={validationStatus === 'error' ? 'true' : 'false'}
	onchange={handleOnChange}
	{value}
	name={value}
	{...rest}
	id={fromFormControl.id}
	aria-describedby={fromFormControl['aria-describedby']}
	data-component={dataComponent ?? 'Checkbox'}
	class={[className, 'Input', 'Checkbox']}
/>

<style>
	/* shared.module.css */
	.Input {
		position: relative;
		display: grid;
		width: var(--base-size-16);
		height: var(--base-size-16);
		margin: 0;

		/* 2px to center align with label (20px line-height) */
		margin-top: var(--base-size-2);
		cursor: pointer;
		background-color: var(--bgColor-default);
		border-color: var(--control-borderColor-emphasis);
		border-style: solid;
		border-width: var(--borderWidth-thin);
		appearance: none;
		place-content: center;

		&:disabled {
			background-color: var(--control-bgColor-disabled);
			border-color: var(--control-borderColor-disabled);
		}
	}

	/* Checkbox.module.css */
	.Checkbox {
		border-radius: var(--borderRadius-small);

		/* checked -> unchecked - add 120ms delay to fully see animation-out */
		transition:
			background-color,
			border-color 80ms cubic-bezier(0.33, 1, 0.68, 1);

		&::before {
			width: var(--base-size-16);
			height: var(--base-size-16);
			visibility: hidden;
			content: '';
			background-color: var(--fgColor-onEmphasis);
			transition: visibility 0s linear 230ms;
			clip-path: inset(var(--base-size-16) 0 0 0);
			mask-image: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOSIgdmlld0JveD0iMCAwIDEyIDkiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMTEuNzgwMyAwLjIxOTYyNUMxMS45MjEgMC4zNjA0MjcgMTIgMC41NTEzMDUgMTIgMC43NTAzMTNDMTIgMC45NDkzMjEgMTEuOTIxIDEuMTQwMTkgMTEuNzgwMyAxLjI4MUw0LjUxODYgOC41NDA0MkM0LjM3Nzc1IDguNjgxIDQuMTg2ODIgOC43NiAzLjk4Nzc0IDguNzZDMy43ODg2NyA4Ljc2IDMuNTk3NzMgOC42ODEgMy40NTY4OSA4LjU0MDQyTDAuMjAxNjIyIDUuMjg2MkMwLjA2ODkyNzcgNS4xNDM4MyAtMC4wMDMzMDkwNSA0Ljk1NTU1IDAuMDAwMTE2NDkzIDQuNzYwOThDMC4wMDM1NTIwNSA0LjU2NjQzIDAuMDgyMzg5NCA0LjM4MDgxIDAuMjIwMDMyIDQuMjQzMjFDMC4zNTc2NjUgNC4xMDU2MiAwLjU0MzM1NSA0LjAyNjgxIDAuNzM3OTcgNC4wMjMzOEMwLjkzMjU4NCA0LjAxOTk0IDEuMTIwOTMgNC4wOTIxNyAxLjI2MzM0IDQuMjI0ODJMMy45ODc3NCA2Ljk0ODM1TDEwLjcxODYgMC4yMTk2MjVDMTAuODU5NSAwLjA3ODk5MjMgMTEuMDUwNCAwIDExLjI0OTUgMEMxMS40NDg1IDAgMTEuNjM5NSAwLjA3ODk5MjMgMTEuNzgwMyAwLjIxOTYyNVoiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo=');
			mask-size: 75%;
			mask-repeat: no-repeat;
			mask-position: center;
			animation: checkmarkOut 80ms cubic-bezier(0.65, 0, 0.35, 1) forwards;
		}

		&:checked,
		&:indeterminate {
			background: var(--control-checked-bgColor-rest);

			/* using bgColor here to avoid a border change in dark high contrast */
			border-color: var(--control-checked-bgColor-rest);

			/* Windows High Contrast mode */
			@media (forced-colors: active) {
				background-color: canvastext;
				border-color: canvastext;
			}
		}

		&:checked::before,
		&:indeterminate::before {
			animation: checkmarkIn 80ms cubic-bezier(0.65, 0, 0.35, 1) forwards 80ms;
		}

		&:checked:disabled,
		&:indeterminate:disabled {
			background-color: var(--control-checked-bgColor-disabled);
			border-color: var(--control-checked-borderColor-disabled);
			opacity: 1;
		}

		&:checked:disabled::before,
		&:indeterminate:disabled::before {
			background-color: var(--control-checked-fgColor-disabled);
		}

		&:disabled {
			cursor: not-allowed;
		}

		&:checked {
			transition:
				background-color,
				border-color 80ms cubic-bezier(0.32, 0, 0.67, 0) 0ms;

			&::before {
				visibility: visible;
				transition: visibility 0s linear 0s;
			}
		}

		&:indeterminate {
			background: var(--control-checked-bgColor-rest);

			&::before {
				mask-image: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iMiIgdmlld0JveD0iMCAwIDEwIDIiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMCAxQzAgMC40NDc3MTUgMC40NDc3MTUgMCAxIDBIOUM5LjU1MjI5IDAgMTAgMC40NDc3MTUgMTAgMUMxMCAxLjU1MjI4IDkuNTUyMjkgMiA5IDJIMUMwLjQ0NzcxNSAyIDAgMS41NTIyOCAwIDFaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K');
				visibility: visible;
			}
		}

		&:focus-visible:not(:disabled) {
			outline: 2px solid var(--focus-outline-color, var(--focus-outlineColor));
			outline-offset: 2px;
			box-shadow: none;
		}
	}

	@keyframes checkmarkIn {
		from {
			clip-path: inset(var(--base-size-16) 0 0 0);
		}

		to {
			clip-path: inset(0 0 0 0);
		}
	}

	@keyframes checkmarkOut {
		from {
			clip-path: inset(0 0 0 0);
		}

		to {
			clip-path: inset(var(--base-size-16) 0 0 0);
		}
	}
</style>
