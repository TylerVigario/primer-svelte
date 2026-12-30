<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	TextInputBaseWrapper in packages/react/src/internal/components/TextInputWrapper.tsx, with
	TextInputWrapper.module.css, in github.com/primer/react, and the rules Select.module.css writes
	for the class Select gives it. The viewport range from @primer/primitives is written out where it
	is used, as Primer's build writes it: regular from 48rem.

	It leaves out a ref to the span.

	It departs from Primer only in that:
	- its classes are TextInputBaseWrapper, TextInputWrapper and Select-TextInputWrapper, where
	  Primer's CSS modules give them hashed names, and Svelte adds its scoping class, which makes
	  each rule one class more specific.
	- it holds the rules for the classes TextInputWrapper and Select give it, which Primer writes in
	  their stylesheets, and the rules for the input, select or textarea inside it are written as
	  :global() under its own class: Svelte drops a rule for an element another component draws.
	- it takes style as a string, which goes after the width, min-width and max-width it sets.
	- one with a textarea sized by its text is a grid, which gets narrower than the width the port gives
	  such a textarea where there is less room. Primer gives it none.
	- the deprecated small variant's font-size is var(--text-body-size-small). Primer writes
	  (--text-body-size-small), which the browser drops, so Primer's keeps the medium size.
	- on a narrow screen in iOS, which zooms in on a field with smaller text, its text is 16 pixels, the
	  small size's too. Primer has this after 38.50.0 (primer/react pull request 9172).
	- the space around its visuals is the other way round in right-to-left text. Primer's stays as it is
	  in left-to-right text (primer/react issue 9402).
	- under forced colours, the arrow in a Select takes FieldText. Primer quotes the colour,
	  'FieldText', which the browser drops.
-->
<!--
	@component
	The box an input, select or textarea is drawn in, with its border, size and validation colour.
-->
<script lang="ts">
	import type { TextInputBaseWrapperProps } from './types.js';

	let {
		class: className,
		style,
		variant,
		size,
		isInputFocused,
		hasTrailingAction,
		validationStatus,
		disabled,
		contrast,
		monospace,
		block,
		width,
		minWidth,
		maxWidth,
		children,
		...restProps
	}: TextInputBaseWrapperProps = $props();

	// React writes a number as pixels for these properties.
	const inPixels = (value: string | number) => (typeof value === 'number' ? `${value}px` : value);

	const wrapperStyle = $derived(
		[
			width ? `width: ${inPixels(width)}` : '',
			minWidth ? `min-width: ${inPixels(minWidth)}` : '',
			maxWidth ? `max-width: ${inPixels(maxWidth)}` : '',
			style ?? ''
		]
			.filter(Boolean)
			.join('; ') || undefined
	);
</script>

<span
	class={[className, 'TextInputBaseWrapper']}
	data-block={block || undefined}
	data-contrast={contrast || undefined}
	data-disabled={disabled || undefined}
	data-focused={isInputFocused || undefined}
	data-monospace={monospace || undefined}
	data-size={size || undefined}
	data-trailing-action={hasTrailingAction || undefined}
	data-no-trailing-action={hasTrailingAction ? undefined : true}
	data-validation={validationStatus || undefined}
	data-variant={variant || undefined}
	style={wrapperStyle}
	data-component="TextInput"
	{...restProps}
>
	{@render children?.()}
</span>

<style>
	/* TextInputWrapper.module.css */
	.TextInputBaseWrapper {
		display: inline-flex;
		min-height: var(--base-size-32);
		overflow: hidden;
		font-size: var(--text-body-size-medium);
		line-height: var(--base-size-20);
		color: var(--fgColor-default);
		vertical-align: middle;
		cursor: text;
		background-color: var(--bgColor-default);
		border: var(--borderWidth-thin) solid var(--control-borderColor-rest);
		border-radius: var(--borderRadius-medium);
		outline: none;
		box-shadow: var(--shadow-inset);
		align-items: stretch;

		:global(input),
		:global(textarea) {
			cursor: text;
		}

		:global(select) {
			cursor: pointer;
		}

		:global(input),
		:global(textarea),
		:global(select) {
			&::placeholder {
				color: var(--fgColor-muted);
			}
		}

		&:where([data-trailing-action][data-focused]),
		&:where([data-no-trailing-action]:focus-within) {
			border-color: var(--borderColor-accent-emphasis);
			outline: var(--borderWidth-thick) solid var(--borderColor-accent-emphasis);
			outline-offset: -1px;
		}

		> :global(textarea) {
			padding: var(--base-size-12);
		}

		/* As wide as the textarea, or as there is room for. */
		&:where(:not([data-block]):has(> :global(textarea[data-auto-size='true']))) {
			display: inline-grid;
			grid-template-columns: minmax(0, max-content);
		}

		&:where([data-contrast]) {
			/* this variable is available behind a feature flag in gh/gh */
			background-color: var(--control-bgColor-contrast, var(--bgColor-inset));
		}

		&:where([data-disabled]) {
			color: var(--fgColor-disabled);
			background-color: var(--control-bgColor-disabled);
			border-color: var(--control-borderColor-disabled);
			box-shadow: none;

			:global(input),
			:global(textarea),
			:global(select) {
				cursor: not-allowed;
			}
		}

		&:where([data-monospace]) {
			font-family: var(--fontStack-monospace);
		}

		&:where([data-validation='error']) {
			border-color: var(--borderColor-danger-emphasis);

			&:where([data-trailing-action][data-focused]),
			&:where([data-no-trailing-action]):focus-within {
				border-color: var(--control-borderColor-danger);
				outline: 2px solid var(--control-borderColor-danger);
				outline-offset: -1px;
			}
		}

		&:where([data-validation='success']) {
			border-color: var(--bgColor-success-emphasis);
		}

		&:where([data-block]) {
			display: flex;
			width: 100%;
			align-self: stretch;
		}

		/* Ensures inputs don't zoom on mobile iPhone but retain their size elsewhere */
		@media screen and (max-width: calc(48rem - 0.02px)) {
			@supports (-webkit-touch-callout: none) {
				font-size: var(--text-body-size-large);
			}
		}

		--inner-action-size: var(--base-size-24); /* Default size */

		&:where([data-size='small']) {
			--inner-action-size: var(--base-size-20);

			min-height: var(--base-size-28);
			padding-top: 3px;
			padding-inline-end: var(--base-size-8);
			padding-bottom: 3px;
			padding-inline-start: var(--base-size-8);
			font-size: var(--text-body-size-small);
			line-height: var(--base-size-20);

			@media screen and (max-width: calc(48rem - 0.02px)) {
				@supports (-webkit-touch-callout: none) {
					font-size: var(--text-body-size-large);
				}
			}
		}

		&:where([data-size='large']) {
			--inner-action-size: var(--base-size-28);

			height: var(--base-size-40);
			padding-top: 10px;
			padding-inline-end: var(--base-size-8);
			padding-bottom: 10px;
			padding-inline-start: var(--base-size-8);
		}

		/* Deprecated */
		&:where([data-variant='small']) {
			min-height: 28px;
			padding-top: 3px;
			padding-inline-end: var(--base-size-8);
			padding-bottom: 3px;
			padding-inline-start: var(--base-size-8);
			font-size: var(--text-body-size-small);
			line-height: var(--base-size-20);

			@media screen and (max-width: calc(48rem - 0.02px)) {
				@supports (-webkit-touch-callout: none) {
					font-size: var(--text-body-size-large);
				}
			}
		}

		/* Deprecated */
		&:where([data-variant='large']) {
			padding-top: 10px;
			padding-inline-end: var(--base-size-8);
			padding-bottom: 10px;
			padding-inline-start: var(--base-size-8);
			font-size: var(--text-title-size-medium);
		}
	}

	.TextInputWrapper {
		padding-inline-end: 0;
		padding-inline-start: 0;

		> :global(input),
		> :global(select) {
			padding-inline-end: 0;
			padding-inline-start: 0;
		}

		/* Repeat and position set for form states (success, error, etc) */
		background-repeat: no-repeat;

		/* For form validation. This keeps images 8px from right and centered vertically. */
		background-position: right 8px center;

		& > :global(:not(:last-child)) {
			margin-inline-end: var(--base-size-8);
		}

		& :global(.TextInput-icon),
		& :global(.TextInput-action) {
			align-self: center;
			color: var(--fgColor-muted);
			flex-shrink: 0;
		}

		/* With leading visual */
		&:where([data-leading-visual]) {
			padding-inline-start: var(--base-size-8);
		}

		/* With trailing visual */
		&:where([data-trailing-visual][data-no-trailing-action]) {
			padding-inline-end: var(--base-size-8);
		}

		/* Only trailing visual */
		&:where([data-no-leading-visual][data-trailing-visual]),
		&:where([data-no-leading-visual][data-trailing-action]) {
			> :global(input),
			> :global(select) {
				padding-inline-start: var(--base-size-8);
			}
		}

		/* Only leading visual */
		&:where([data-no-trailing-visual][data-no-trailing-action]) > :global(input),
		&:where([data-no-trailing-visual][data-no-trailing-action]) > :global(select) {
			padding-inline-end: var(--base-size-8);
		}

		/* No visuals at all */
		&:where([data-no-leading-visual][data-no-trailing-visual][data-no-trailing-action])
			> :global(input),
		&:where([data-no-leading-visual][data-no-trailing-visual][data-no-trailing-action])
			> :global(select) {
			padding-inline-start: var(--base-size-12);
			padding-inline-end: var(--base-size-12);
		}
	}

	/* Large size input */
	.TextInputWrapper:where([data-size='large']) {
		&:where([data-leading-visual]) {
			padding-inline-start: var(--base-size-12);
		}

		&:where([data-trailing-visual][data-no-trailing-action]) {
			padding-inline-end: var(--base-size-12);
		}
	}

	/* Select.module.css, for the class Select gives the wrapper */
	.Select-TextInputWrapper {
		position: relative;
		overflow: hidden;

		@media screen and (forced-colors: active) {
			:global(svg) {
				fill: FieldText;
			}
		}
	}
</style>
