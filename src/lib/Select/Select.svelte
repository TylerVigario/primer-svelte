<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Select/Select.tsx and Select.module.css, in github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, by which Primer's FormControl finds the select among
	its children.

	It departs from Primer only in that:
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are Select, Disabled and ArrowIndicator, where Primer's CSS modules give them
	  hashed names, and Svelte adds its scoping class, which makes each rule one class more specific.
	- the class it gives the wrapper is Select-TextInputWrapper, and that class's rules are in
	  TextInputBaseWrapper, which draws the wrapper's span.
	- its value can be bound with `bind:value`, where Primer takes it one way, as React has no
	  two-way binding. While the app gives it no value, or one it handed the binding itself, the
	  browser keeps the choice, as in Primer, and hands the binding the option it falls to when the
	  options change. It hands the binding an option chosen before the page hydrated, too, which
	  Primer leaves the select on without telling the app.
	- with a placeholder and no defaultValue, it hands the select an empty defaultValue, the
	  placeholder's value, so the select starts on the placeholder. Primer hands it the
	  placeholder's text, which no option has as its value, so a required Select, whose placeholder
	  is disabled, starts on its first choice instead.
	- under forced colours, a disabled Select's arrow takes GrayText from a rule for the arrow beside
	  the select. Primer quotes the colour, 'GrayText', which the browser drops, and writes the rule
	  for an svg inside the select, where no svg is drawn.
	- in a FormControl, it takes the id, disabled, required and aria-describedby that Primer's
	  FormControl hands it from the FormControl's context, and warns of what Primer's FormControl
	  warns of. It takes no validationStatus from the FormControl's validation message, which
	  Primer's FormControl hands it, and warns when it has none of its own beside one. Its
	  aria-describedby lists its own ids first, then the FormControl's message's and caption's,
	  where Primer's FormControl lets its own replace them in the vertical layout and drops them in
	  the horizontal layout.
-->
<!--
	@component
	A native select in Primer's look, with an optional placeholder.
-->
<script lang="ts">
	import { BROWSER } from 'esm-env';
	import { onMount, untrack } from 'svelte';
	import { createAttachmentKey } from 'svelte/attachments';
	import {
		formControlInputProps,
		getFormControlContext,
		warnOfOwnInputProps
	} from '../FormControl/FormControlContext.js';
	import TextInputWrapper from '../internal/components/TextInputWrapper/TextInputWrapper.svelte';
	import { warning } from '../internal/utils/warning.js';
	import type { SelectProps } from './types.js';

	let {
		block,
		children,
		class: className,
		defaultValue,
		disabled: disabledProp,
		onchange,
		placeholder,
		size,
		required: requiredProp,
		validationStatus,
		value = $bindable(),
		ref = $bindable(),
		...rest
	}: SelectProps = $props();

	const formControl = getFormControlContext();
	const fromFormControl = $derived(
		formControlInputProps(formControl, {
			id: rest.id ?? undefined,
			disabled: disabledProp ?? undefined,
			required: requiredProp ?? undefined,
			'aria-describedby': rest['aria-describedby'] ?? undefined
		})
	);
	const disabled = $derived(fromFormControl.disabled);
	const required = $derived(fromFormControl.required);

	$effect.pre(() => {
		if (!formControl) return;
		warnOfOwnInputProps({ id: rest.id, disabled: disabledProp, required: requiredProp });
		warning(
			formControl.layout === 'horizontal' && formControl.hasLeadingVisual,
			'A leading visual is only rendered for a checkbox or radio form control. If you want to render a leading visual inside of your input, check if your input supports a leading visual.'
		);
		warning(
			formControl.layout !== 'horizontal' && formControl.validationMessageId && !validationStatus,
			`the input isn't drawn in its validation message's state: pass the message's variant to the input component as validationStatus`
		);
	});

	// The element for this component's own use: an unbound ref is lost once the app spreads new props.
	let select: HTMLSelectElement;

	// The value the select last handed its binding itself while the app gave it none, which leaves
	// it as it is.
	let taken: { value: SelectProps['value'] } | undefined;

	// Whether the select is on the option of its value: while the app gives it one.
	const followsValue = $derived.by(() => {
		if (taken && taken.value === value) return false;
		taken = undefined;
		return value !== undefined;
	});

	// Puts the select on the option of its value, which the server draws selected. Svelte's own
	// bind:value would leave a select with no value on no option when its options change.
	function choose() {
		if (followsValue) select.value = String(value);
	}

	// Hands the binding the value of the option the select is on, if it is on one.
	function take(from = select) {
		const option = from.selectedOptions[0];
		if (!option || (value !== undefined && option.value === String(value))) return;
		if (!followsValue) taken = { value: option.value };
		value = option.value;
	}

	// Takes an option chosen between the server's markup and the page's scripts: the select is on
	// another option than the one the server drew selected for its value. It is an attachment among
	// the select's spread attributes because those run before Svelte marks the defaultValue's option
	// selected, which can move the select to it.
	const earlyChoice = {
		[createAttachmentKey()]: (drawn: HTMLSelectElement) =>
			untrack(() => {
				const options = [...drawn.options];
				if (options.some((option) => option.defaultSelected && !option.selected)) take(drawn);
			})
	};

	$effect(choose);

	onMount(() => {
		if (!followsValue) take();
		const observer = new MutationObserver(() => (followsValue ? choose() : take()));
		observer.observe(select, {
			attributeFilter: ['value'],
			childList: true,
			subtree: true
		});
		return () => observer.disconnect();
	});

	function handleReset(event: Event) {
		if (select.form !== event.target) return;
		// The form puts its inputs back once the reset event has run its course.
		queueMicrotask(() => {
			if (!event.defaultPrevented) take();
		});
	}

	const handleChange: SelectProps['onchange'] = (event) => {
		take();
		onchange?.(event);
	};

	// Primer's ArrowIndicator adds its own class to the one Select gives it, which is the same, so
	// the arrow has it twice.
</script>

<svelte:document onresetcapture={handleReset} />

<TextInputWrapper
	{block}
	{disabled}
	{size}
	{validationStatus}
	class={['Select-TextInputWrapper', className]}
>
	<select
		{...rest}
		{...BROWSER ? earlyChoice : { value }}
		bind:this={
			() => select,
			(drawn) => {
				select = drawn;
				ref = drawn;
			}
		}
		onchange={handleChange}
		id={fromFormControl.id}
		aria-describedby={fromFormControl['aria-describedby']}
		{required}
		{disabled}
		aria-invalid={validationStatus === 'error' ? 'true' : 'false'}
		class={['Select', disabled && 'Disabled']}
		data-hasplaceholder={Boolean(placeholder)}
		defaultValue={defaultValue ?? (placeholder ? '' : undefined)}
		data-component="Select"
	>
		{#if placeholder}
			<option value="" disabled={required} hidden={required} data-component="Select.Option">
				{placeholder}
			</option>
		{/if}
		{@render children?.()}
	</select><svg
		aria-hidden="true"
		width="16"
		height="16"
		fill="currentColor"
		xmlns="http://www.w3.org/2000/svg"
		class={['ArrowIndicator', 'ArrowIndicator']}
	>
		<path
			d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"
		/>
	</svg>
</TextInputWrapper>

<style>
	.Select {
		width: 100%;
		margin-top: 1px;
		margin-bottom: 1px;
		margin-left: 1px;
		font-size: inherit;
		color: currentColor;

		/* Firefox hacks:
		 * 1. Makes Firefox's native dropdown menu's background match the theme.
		 *    background-color should be 'transparent', but Firefox uses the background-color on
		 *    <select> to determine the background color used for the dropdown menu.
		 * 2. Adds 1px margins to the <select> so the background color doesn't hide the focus outline created with an inset box-shadow.
		 */
		background-color: inherit;
		border: 0;
		border-radius: inherit;
		outline: none;
		appearance: none;

		/* 2. Prevents visible overlap of partially transparent background colors.
		 *    'colors.input.disabledBg' happens to be partially transparent in light mode, so we use a
		 *    transparent background-color on a disabled <select>.
		 */
		&:disabled {
			background-color: transparent;
		}

		/* 3. Maintain dark bg color in Firefox on Windows high-contrast mode
		 *    Firefox makes the <select>'s background color white when setting 'background-color: transparent;'
		 */
		@media screen and (forced-colors: active) {
			&:disabled {
				background-color: -moz-combobox;
			}
		}
	}

	.Disabled {
		@media screen and (forced-colors: active) {
			& + .ArrowIndicator {
				fill: GrayText;
			}
		}
	}

	.ArrowIndicator {
		position: absolute;
		top: 50%;
		right: var(--base-size-4);
		pointer-events: none;
		transform: translateY(-50%);
	}
</style>
