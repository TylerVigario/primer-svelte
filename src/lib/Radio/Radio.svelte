<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Radio/Radio.tsx
	and Radio.module.css, with the styles it shares with Checkbox from
	packages/react/src/Checkbox/shared.module.css, in github.com/primer/react, and the focusOutline
	mixin from packages/postcss-preset-primer/src/mixins/focusOutline.css written out where it is
	used.

	It leaves out Primer's `__SLOT__` marker, by which Primer's FormControl finds the radio among
	its children.

	It departs from Primer only in that:
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are Input and Radio, where Primer's CSS modules give them hashed names, and Svelte
	  adds its scoping class, which makes each rule one class more specific.
	- it warns of a missing name in the browser, where Primer also warns on the server.
	- in a RadioGroup that checks its radios by a value the app gives it, it is checked when its
	  value is the group's, and is unchecked otherwise, where Primer's RadioGroup has no value.
	- in a FormControl, it takes the id, disabled and aria-describedby that Primer's FormControl
	  hands it from the FormControl's context, and is never required there, as in Primer. It warns
	  of what Primer's FormControl warns of, and also when the FormControl's layout isn't
	  horizontal. Its aria-describedby lists its own ids first, then the FormControl's caption's,
	  where Primer's FormControl drops its own.
-->
<!--
	@component
	An accessible, native radio component for selecting one option from a list.
-->
<script lang="ts">
	import {
		formControlInputProps,
		getFormControlContext,
		warnOfChoiceInput,
		warnOfOwnInputProps
	} from '../FormControl/FormControlContext.js';
	import { warning } from '../internal/utils/warning.js';
	import { getRadioGroupContext } from '../RadioGroup/RadioGroupContext.js';
	import type { RadioProps } from './types.js';

	let {
		checked,
		disabled,
		name: nameProp,
		onchange,
		required,
		value,
		class: className,
		'aria-hidden': ariaHidden = false,
		ref = $bindable(),
		...rest
	}: RadioProps = $props();

	const radioGroupContext = getRadioGroupContext();
	const name = $derived(nameProp || radioGroupContext?.name);
	const formControl = getFormControlContext();
	const fromFormControl = $derived(
		formControlInputProps(
			formControl,
			{
				id: rest.id ?? undefined,
				disabled,
				required,
				'aria-describedby': rest['aria-describedby'] ?? undefined
			},
			{ radio: true }
		)
	);

	$effect.pre(() => {
		if (!formControl) return;
		warnOfOwnInputProps({ id: rest.id, disabled, required });
		warnOfChoiceInput(formControl);
		warning(required, 'An individual radio cannot be a required field.');
	});

	const isChecked = $derived(
		radioGroupContext?.checksRadios ? radioGroupContext.value === value : checked
	);

	// What the app last made its checked, which the radio keeps once it is given none, as Primer's
	// does. Given none from the start, the input gets no checked attribute, as Svelte would uncheck
	// a radio on its defaultChecked by an undefined one.
	let lastChecked: RadioProps['checked'];

	const checkedAttribute = $derived.by(() => {
		if (checked !== undefined) lastChecked = checked;
		if (radioGroupContext?.checksRadios) {
			return radioGroupContext.drawn ? { checked: isChecked } : {};
		}
		return lastChecked === undefined ? {} : { checked: lastChecked };
	});

	const handleOnChange: RadioProps['onchange'] = (event) => {
		radioGroupContext?.onchange?.(event);
		onchange?.(event);
	};

	$effect.pre(() => {
		if (!name && !ariaHidden) {
			console.warn(
				'A radio input must have a `name` attribute. Pass `name` as a prop directly to each Radio, or nest them in a `RadioGroup` component with a `name` prop'
			);
		}
	});
</script>

<input
	bind:this={ref}
	type="radio"
	{value}
	{name}
	disabled={fromFormControl.disabled}
	{...checkedAttribute}
	aria-checked={isChecked ? 'true' : 'false'}
	required={fromFormControl.required}
	onchange={handleOnChange}
	class={[className, 'Input', 'Radio']}
	{...rest}
	id={fromFormControl.id}
	aria-describedby={fromFormControl['aria-describedby']}
	data-component="Radio"
	{@attach radioGroupContext?.radio}
/>

<style>
	/* Checkbox/shared.module.css */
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

	/* Radio.module.css */
	.Radio {
		border-radius: var(--borderRadius-full, 100vh);
		transition:
			background-color,
			border-color 80ms cubic-bezier(0.33, 1, 0.68, 1); /* checked -> unchecked - add 120ms delay to fully see animation-out */

		&:where(:checked) {
			background-color: var(--control-checked-fgColor-rest);

			/* using bgColor here to avoid a border change in dark high contrast */
			border-color: var(--control-checked-bgColor-rest);
			border-width: var(--borderWidth-thicker);

			&:disabled {
				cursor: not-allowed;
				background-color: var(--control-checked-fgColor-disabled);
				border-color: var(--control-checked-bgColor-disabled);
			}
		}

		&:focus-visible {
			outline: 2px solid var(--focus-outline-color, var(--focus-outlineColor));
			outline-offset: 2px;
			box-shadow: none;
		}

		@media (forced-colors: active) {
			background-color: canvastext;
			border-color: canvastext;
		}
	}
</style>
