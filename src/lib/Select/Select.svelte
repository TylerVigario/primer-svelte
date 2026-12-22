<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Select/Select.tsx and Select.module.css, in github.com/primer/react.

	It leaves out a ref to the select.

	It departs from Primer only in that:
	- its classes are Select, Disabled and ArrowIndicator, where Primer's CSS modules give them
	  hashed names, and Svelte adds its scoping class, which makes each rule one class more specific.
	- the class it gives the wrapper is Select-TextInputWrapper, and that class's rules are in
	  TextInputBaseWrapper, which draws the wrapper's span.
	- with a placeholder and no defaultValue, it hands the select an empty defaultValue, the
	  placeholder's value, so the select starts on the placeholder. Primer hands it the
	  placeholder's text, which no option has as its value, so a required Select, whose placeholder
	  is disabled, starts on its first choice instead.
	- under forced colours, a disabled Select's arrow takes GrayText from a rule for the arrow beside
	  the select. Primer quotes the colour, 'GrayText', which the browser drops, and writes the rule
	  for an svg inside the select, where no svg is drawn.
-->
<!--
	@component
	A native select in Primer's look, with an optional placeholder.
-->
<script lang="ts">
	import TextInputWrapper from '../internal/components/TextInputWrapper/TextInputWrapper.svelte';
	import type { SelectProps } from './types.js';

	let {
		block,
		children,
		class: className,
		defaultValue,
		disabled,
		placeholder,
		size,
		required,
		validationStatus,
		...rest
	}: SelectProps = $props();

	// Primer's ArrowIndicator adds its own class to the one Select gives it, which is the same, so
	// the arrow has it twice.
</script>

<TextInputWrapper
	{block}
	{disabled}
	{size}
	{validationStatus}
	class={['Select-TextInputWrapper', className]}
>
	<select
		{...rest}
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
