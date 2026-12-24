<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/FormControl/FormControl.tsx and FormControl.module.css, in
	github.com/primer/react.

	It leaves out Primer's `__SLOT__` marker, and the case where it holds a SelectPanel, which isn't
	ported.

	It departs from Primer where Svelte needs it to:
	- Its ref is a bindable prop, where React forwards a ref.
	- It takes its label, caption, validation message and leading visual as the snippets `label`,
	  `caption`, `validation` and `leadingVisual`, and draws its input from `children`, where Primer
	  picks each out of its children. A Svelte component can't read its children.
	- Its layout comes from its `layout` prop alone, where Primer also picks the horizontal layout
	  for a Checkbox or Radio. A Checkbox or Radio in its vertical layout warns.
	- The input takes what Primer's FormControl hands it, its id, disabled, required and
	  aria-describedby, from this component's context, through formControlInputProps. The input
	  isn't drawn in the validation message's state unless `validationStatus` is written on it, and
	  warns when it isn't.
	- The input's aria-describedby lists its own ids first, then the validation message's and the
	  caption's, without duplicates. Primer lets the caption's id replace the input's own in the
	  horizontal layout, and the input's own replace the message's and caption's in the vertical
	  layout, so one set goes unannounced: a bug Primer's staff filed in primer/react issue 9068.
	- A caption or validation message given its own id tells this component that id in the
	  browser, and the input is described by it from then on. On the server, and until the page
	  hydrates, the input is described by the ids derived from the FormControl's id, as in Primer,
	  so it points at an id that isn't drawn. Primer's staff list this as a bug in primer/react
	  issue 9155.
	- The input warns of its own id, disabled or required, and a Checkbox or Radio of a validation
	  message, and a Radio of its own required, where Primer's FormControl warns of them from the
	  input's props. Of the inputs, only the port's own warn.
	- In the vertical layout, it warns of a leading visual, which it doesn't draw, whatever input it
	  holds, and in the horizontal layout the port's Select warns of one, where Primer warns of one
	  beside any input that isn't a Checkbox or Radio.
	- Its vertical layout has no data-has-label attribute, which Primer sets from the label's
	  visuallyHidden prop. Its stylesheet asks instead, with :has(), whether the label in it is
	  visually hidden. That rule is as specific as Primer's.
	- It draws its children in the order given, text among them, where Primer draws its input first
	  and leaves out every child that isn't an element.
	- It logs its missing label in the browser, where Primer also logs it on the server.
	- The rules for what the label, caption and input draw reach past Svelte's scoping, anchored to
	  its own elements, as Svelte drops a rule for an element another component draws.
	- Its classes are ControlHorizontalLayout, ControlVerticalLayout, ControlChoiceInputs,
	  LabelContainer and LeadingVisual, where Primer's CSS modules give them hashed names. Svelte
	  adds its scoping class to each rule, so every rule but the one above is one class more
	  specific than Primer's.
-->
<!--
	@component
	A labelled input, with an optional caption and validation message, laid out vertically, or
	horizontally for a checkbox or radio with an optional leading visual.
-->
<script lang="ts">
	import { getCheckboxOrRadioGroupContext } from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupContext.js';
	import ValidationAnimationContainer from '../internal/components/ValidationAnimationContainer.svelte';
	import { warning } from '../internal/utils/warning.js';
	import { setFormControlContext } from './FormControlContext.js';
	import type { FormControlProps } from './types.js';

	let {
		children,
		label,
		caption,
		validation,
		leadingVisual,
		disabled: disabledProp,
		layout = 'vertical',
		id: idProp,
		required,
		class: className,
		style,
		ref = $bindable()
	}: FormControlProps = $props();

	const choiceGroupContext = getCheckboxOrRadioGroupContext();
	const disabled = $derived(choiceGroupContext.disabled || disabledProp);
	const generatedId = $props.id();
	const id = $derived(idProp ?? generatedId);
	// The ids a validation message or caption was given, which each tells this component in the
	// browser.
	let ownValidationMessageId = $state<string>();
	let ownCaptionId = $state<string>();
	const validationMessageId = $derived(
		validation ? (ownValidationMessageId ?? `${id}-validationMessage`) : undefined
	);
	const captionId = $derived(caption ? (ownCaptionId ?? `${id}-caption`) : undefined);
	const labelId = $derived(label ? `${id}-label` : undefined);

	setFormControlContext({
		get captionId() {
			return captionId;
		},
		get disabled() {
			return disabled;
		},
		get id() {
			return id;
		},
		get required() {
			return required;
		},
		get validationMessageId() {
			return validationMessageId;
		},
		get labelId() {
			return labelId;
		},
		get layout() {
			return layout;
		},
		get hasLeadingVisual() {
			return Boolean(leadingVisual);
		},
		setOwnCaptionId(value) {
			ownCaptionId = value;
		},
		setOwnValidationMessageId(value) {
			ownValidationMessageId = value;
		}
	});

	$effect.pre(() => {
		if (!label) {
			console.error(
				`The input field with the id ${id} MUST have a FormControl.Label child.\n\nIf you want to hide the label, pass the 'visuallyHidden' prop to the FormControl.Label component.`
			);
		}
	});

	$effect.pre(() => {
		warning(
			layout === 'vertical' && leadingVisual,
			'A leading visual is only rendered for a checkbox or radio form control. If you want to render a leading visual inside of your input, check if your input supports a leading visual.'
		);
	});
</script>

<!--
	Comments hold the line breaks between parts here: Svelte keeps whitespace between elements as a
	space, which Primer doesn't draw.
-->
<!-- prettier-ignore -->
{#if layout === 'horizontal'}<div
		bind:this={ref}
		data-has-leading-visual={leadingVisual ? '' : undefined}
		class={[className, 'ControlHorizontalLayout']}
		{style}
		data-component="FormControl"
	><div class="ControlChoiceInputs">{@render children?.()}</div><!--
		-->{#if leadingVisual}<div
				class="LeadingVisual"
				data-disabled={disabled ? '' : undefined}
				data-has-caption={caption ? '' : undefined}
			>{@render leadingVisual()}</div>{/if}<!--
		--><div class="LabelContainer">{@render label?.()}{@render caption?.()}</div><!--
	--></div>{:else}<div
		bind:this={ref}
		class={[className, 'ControlVerticalLayout']}
		{style}
		data-component="FormControl"
	>{@render label?.()}{@render children?.()}<!--
		-->{#if validation}<ValidationAnimationContainer show>{@render validation()}</ValidationAnimationContainer>{/if}<!--
		-->{@render caption?.()}</div>{/if}

<style>
	.ControlHorizontalLayout {
		display: flex;

		&:where([data-has-leading-visual]) {
			align-items: center;
		}
	}

	.ControlVerticalLayout {
		display: flex;
		flex-direction: column;
		align-items: flex-start;

		& > :global(*:not(label) + *) {
			margin-top: var(--base-size-4);
		}

		/* Primer asks whether the label is visible by an attribute it sets from the label's props. */
		&:where(:not(:has(> :global([data-component='FormControl.Label'][data-visually-hidden]))))
			> :global(* + *) {
			margin-top: var(--base-size-4);
		}
	}

	.ControlChoiceInputs > :global(input) {
		margin-right: 0;
		margin-left: 0;
	}

	.LabelContainer {
		> :global(*) {
			padding-left: var(--stack-gap-condensed);
		}

		> :global(label) {
			font-weight: var(--base-text-weight-normal);
		}
	}

	.LeadingVisual {
		margin-left: var(--base-size-8);
		color: var(--fgColor-muted);

		&:where([data-disabled]) {
			color: var(--control-fgColor-disabled);
		}

		> :global(*) {
			min-width: var(--text-body-size-large);
			min-height: var(--text-body-size-large);
			fill: currentColor;
		}

		> :global(*:where([data-has-caption])) {
			min-width: var(--base-size-24);
			min-height: var(--base-size-24);
		}
	}
</style>
