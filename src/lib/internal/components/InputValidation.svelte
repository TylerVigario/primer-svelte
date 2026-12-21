<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/internal/components/InputValidation.tsx and InputValidation.module.css, in
	github.com/primer/react.

	It leaves out nothing.

	It departs from Primer where a Content Security Policy or Svelte needs it to:
	- It draws the span that Primer has Text draw, with Text's class and the same attributes, so that
	  its stylesheet reaches it: Svelte drops a rule for an element another component draws.
	- The icon's box height and the text's line height are set by the stylesheet below, not by style
	  attributes, which a Content Security Policy may refuse.
	- Its classes are InputValidation, ValidationIcon and ValidationText, where Primer's CSS modules
	  give them hashed names, and Svelte adds its scoping class, which makes each rule one class more
	  specific.
-->
<!--
	@component
	A validation message, coloured and marked with an icon by its status.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import AlertFillIcon from '../../octicons/__generated__/AlertFillIcon.svelte';
	import CheckCircleFillIcon from '../../octicons/__generated__/CheckCircleFillIcon.svelte';
	import type { FormValidationStatus } from '../../utils/types/FormValidationStatus.js';

	let {
		children,
		class: className,
		id,
		validationStatus,
		style,
		'data-component': dataComponent,
		...rest
	}: HTMLAttributes<HTMLElement> & {
		id: string;
		validationStatus?: FormValidationStatus;
		'data-component'?: string;
		children?: Snippet;
	} = $props();

	const validationIconMap = {
		success: CheckCircleFillIcon,
		error: AlertFillIcon
	};

	const IconComponent = $derived(
		validationStatus ? validationIconMap[validationStatus] : undefined
	);

	const iconSize = 12;
</script>

<span
	class={[className, 'InputValidation', 'Text']}
	data-component={dataComponent}
	{...rest}
	data-validation-status={validationStatus}
	{style}
>
	{#if IconComponent}<span aria-hidden="true" class="ValidationIcon">
			<IconComponent size={iconSize} fill="currentColor" />
		</span>{/if}<span {id} class="ValidationText">{@render children?.()}</span>
</span>

<style>
	.InputValidation {
		display: flex;
		font-size: var(--text-body-size-small);
		font-weight: var(--base-text-weight-semibold);
		color: var(--inputValidation-fgColor);

		/* Links come from whoever gives the message, so this rule reaches past Svelte's scoping. */
		& :global(:where(a)) {
			color: currentColor;
			text-decoration: underline;
		}

		&:where([data-validation-status='success']) {
			--inputValidation-fgColor: var(--fgColor-success);
		}

		&:where([data-validation-status='error']) {
			--inputValidation-fgColor: var(--fgColor-danger);
		}
	}

	/*
	 * Primer sets the next two custom properties in style attributes, from a 12px icon on a caption
	 * line height of 16/12: the icon's box is 12 × 16/12 high. Primer sets that height as a bare
	 * number, as here.
	 */
	.ValidationIcon {
		--inputValidation-iconSize: 16;

		display: flex;
		margin-top: var(--base-size-2);
		margin-inline-end: var(--base-size-4);
		min-height: var(--inputValidation-iconSize);
	}

	.ValidationText {
		--inputValidation-lineHeight: 1.3333333333333333;

		line-height: var(--inputValidation-lineHeight);
	}
</style>
