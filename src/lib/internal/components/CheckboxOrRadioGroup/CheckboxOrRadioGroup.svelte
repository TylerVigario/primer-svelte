<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroup.tsx and
	CheckboxOrRadioGroup.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer where Svelte needs it to:
	- It takes its label, caption and validation message as the snippets `label`, `caption` and
	  `validation`, where Primer picks them out of its children. A Svelte component can't read its
	  children.
	- Its legend has no data-legend-visible attribute, which Primer sets from the label's
	  visuallyHidden prop. Its stylesheet asks instead, with :has(), whether a label that isn't
	  visually hidden is in the legend.
	- The validation message draws its own hidden copy in the legend, where Primer's group draws it
	  from the message's children.
	- It draws text among its inputs, where Primer leaves out every child that isn't an element.
	- It warns of a missing label in the browser, where Primer also warns on the server.
	- The rules for the label and the caption, which other components draw, are scoped to its legend
	  and its fieldset, with these in :where() so that each stays one class, as Primer's is. Svelte
	  drops a rule for an element another component draws.
	- Its classes are GroupFieldset, GroupLegend and Body, where Primer's CSS modules give them
	  hashed names, and Svelte adds its scoping class, which makes each of their rules one class
	  more specific.
-->
<!--
	@component
	A group of checkboxes or radios, labelled by its legend or by `aria-labelledby`, with a caption
	and a validation message. CheckboxGroup and RadioGroup draw it.
-->
<script lang="ts">
	import VisuallyHidden from '../../../_VisuallyHidden.svelte';
	import ValidationAnimationContainer from '../ValidationAnimationContainer.svelte';
	import { setCheckboxOrRadioGroupContext } from './CheckboxOrRadioGroupContext.js';
	import LegendCopy from './CheckboxOrRadioGroupLegendCopy.svelte';
	import type { CheckboxOrRadioGroupProps } from './types.js';

	let {
		'aria-labelledby': ariaLabelledby,
		children,
		disabled = false,
		id: idProp,
		required = false,
		class: className,
		'data-component': dataComponentProp,
		label,
		caption,
		validation
	}: CheckboxOrRadioGroupProps = $props();

	const generatedId = $props.id();
	const id = $derived(idProp ?? generatedId);
	const validationMessageId = $derived(validation ? `${id}-validationMessage` : undefined);
	const captionId = $derived(caption ? `${id}-caption` : undefined);
	const requiredMessageId = $derived(required ? `${id}-requiredMessage` : undefined);

	$effect.pre(() => {
		if (!label && !ariaLabelledby) {
			console.warn(
				'A choice group must be labelled using a `CheckboxOrRadioGroup.Label` child, or by passing `aria-labelledby` to the CheckboxOrRadioGroup component.'
			);
		}
	});

	setCheckboxOrRadioGroupContext({
		get disabled() {
			return disabled;
		},
		get required() {
			return required;
		},
		get captionId() {
			return captionId;
		},
		get validationMessageId() {
			return validationMessageId;
		},
		get parentName() {
			return dataComponentProp;
		}
	});
</script>

<!--
	Comments hold the line breaks between parts here: Svelte keeps whitespace between elements as a
	space, which Primer doesn't draw.
-->
<!-- prettier-ignore -->
<div><svelte:element
		this={label ? 'fieldset' : 'div'}
		data-component={dataComponentProp}
		class={[className, 'GroupFieldset']}
		data-validation={validation ? '' : undefined}
		{...label ? { disabled } : {}}
	>{#if label}<!--
			Placing the caption text and validation text in the <legend> provides a better user
			experience for more screenreaders.

			Reference: https://blog.tenon.io/accessible-validation-of-checkbox-and-radiobutton-groups/
		--><legend class="GroupLegend">{@render label()}<!--
			-->{#if required}<VisuallyHidden>, required</VisuallyHidden>{/if}<!--
			-->{@render caption?.()}<!--
			-->{#if validation}<LegendCopy>{@render validation()}</LegendCopy>{/if}<!--
		--></legend>{:else}<!--
			If CheckboxOrRadioGroup.Label wasn't passed as a child, we don't render a <legend>
			but we still want to render a caption
		-->{@render caption?.()}<!--
		-->{#if required && requiredMessageId}<VisuallyHidden id={requiredMessageId}>Required</VisuallyHidden>{/if}<!--
	-->{/if}<div
			class="Body"
			{...!label
				? {
						'aria-labelledby': ariaLabelledby,
						'aria-describedby': [validationMessageId, captionId, requiredMessageId]
							.filter(Boolean)
							.join(' '),
						as: 'div',
						role: 'group'
					}
				: {}}
		>{@render children?.()}</div><!--
	--></svelte:element><!--
	-->{#if validation}<!--
		If we have CheckboxOrRadioGroup.Label as a child, we render a screenreader-accessible
		validation message in the <legend>
		--><ValidationAnimationContainer aria-hidden={Boolean(label)} show>{@render validation()}</ValidationAnimationContainer>{/if}<!--
--></div>

<style>
	.Body {
		display: flex;
		padding: 0;
		margin: 0;
		list-style: none;
		flex-direction: column;

		& > :global(* + *) {
			margin-top: var(--base-size-8);
		}
	}

	.GroupFieldset {
		padding: 0;
		margin: 0;
		border: none;

		&:where([data-validation]) {
			margin-bottom: var(--base-size-8);
		}
	}

	.GroupLegend {
		padding: 0;

		/* Primer asks whether the legend is visible by an attribute it sets from the label's props. */
		&:where(:has(:global(.RadioGroupLabel:not(.InternalVisuallyHidden)))) {
			margin-bottom: var(--base-size-8);
		}
	}

	:where(.GroupFieldset) :global {
		.CheckboxOrRadioGroupCaption {
			font-size: var(--text-body-size-medium);
			color: var(--fgColor-muted);
		}
	}

	:where(.GroupLegend) :global {
		.RadioGroupLabel {
			display: block;
			font-size: var(--text-body-size-medium);
			font-weight: var(--base-text-weight-semibold);

			&:where([data-label-disabled]) {
				color: var(--fgColor-muted);
			}
		}
	}
</style>
