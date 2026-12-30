<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Textarea/Textarea.tsx and TextArea.module.css, in github.com/primer/react. Its
	count is in CharacterCount.

	It departs from Primer in that:
	- one with autoSize grows in height only, and is as wide as its cols say. Primer's is as wide as its
	  text too, and so 27 pixels wide while it is empty (primer/react issue 9552).
	- its count follows a form's reset, what was typed before the page hydrated, and a characterLimit
	  given later. Primer's stays as it was (issue 9553).
	- a characterLimit of 0 is a limit. Primer draws a 0 after the textarea instead (issue 9403).
	- screen readers are told how many characters are over the limit along with what describes the
	  textarea. Primer has this after 38.50.0 (primer/react pull request 9182).
	- what the app describes the textarea by comes first, then what a FormControl does, as in the port's
	  other inputs, and its limit after them. Primer has the limit first.
	- it draws no div, which ends the paragraph a textarea is in. Primer does with a characterLimit (issue
	  9554).
	- its value can be bound with `bind:value`, where Primer takes it one way, as React has no two-way
	  binding. As with Svelte's own textarea, one given a value can still be typed in.
	- in a FormControl, it takes the id, disabled, required and aria-describedby that Primer's
	  FormControl hands it from the FormControl's context, and warns of what Primer's FormControl warns
	  of. It takes no validationStatus from the FormControl's validation message, and warns when it has
	  none of its own beside one.
	- its style is a string, which goes after the heights it sets.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is TextArea, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping
	  class, which makes each rule one class more specific.
-->
<!--
	@component
	A field for several lines of text.

	```svelte
	<FormControl>
		{#snippet label()}<FormControl.Label>Notes</FormControl.Label>{/snippet}
		<Textarea bind:value={notes} />
	</FormControl>
	```
-->
<script lang="ts" module>
	const DEFAULT_TEXTAREA_ROWS = 7;
	const DEFAULT_TEXTAREA_COLS = 30;
	const DEFAULT_TEXTAREA_RESIZE = 'both';
</script>

<script lang="ts">
	import { BROWSER } from 'esm-env';
	import {
		formControlInputProps,
		getFormControlContext,
		warnOfFieldInput
	} from '../FormControl/FormControlContext.js';
	import CharacterCount from '../internal/components/CharacterCount.svelte';
	import TextInputBaseWrapper from '../internal/components/TextInputWrapper/TextInputBaseWrapper.svelte';
	import { getCharacterCountState } from '../internal/utils/characterCounter.js';
	import type { TextareaProps } from './types.js';

	let {
		value = $bindable(),
		disabled: disabledProp,
		required: requiredProp,
		validationStatus,
		rows = DEFAULT_TEXTAREA_ROWS,
		cols = DEFAULT_TEXTAREA_COLS,
		resize = DEFAULT_TEXTAREA_RESIZE,
		autoSize,
		block,
		contrast,
		class: className,
		minHeight,
		maxHeight,
		style,
		characterLimit,
		defaultValue,
		ref = $bindable(),
		...rest
	}: TextareaProps = $props();

	const formControl = getFormControlContext();
	const fromFormControl = $derived(
		formControlInputProps(formControl, {
			id: rest.id ?? undefined,
			disabled: disabledProp ?? undefined,
			required: requiredProp ?? undefined,
			'aria-describedby': rest['aria-describedby'] ?? undefined
		})
	);

	$effect.pre(() => {
		if (!formControl) return;
		warnOfFieldInput(formControl, {
			id: rest.id,
			disabled: disabledProp,
			required: requiredProp,
			validationStatus
		});
	});

	const uid = $props.id();
	const limitId = `${uid}-character-limit`;
	const countId = `${uid}-character-count`;

	// Until it is on the page, and hands its binding what is in it, a textarea without a value has the one
	// it starts with.
	let isOnPage = $state(false);
	$effect(() => void (isOnPage = true));
	const text = $derived(String(value ?? (isOnPage ? undefined : defaultValue) ?? ''));
	const limit = $derived(characterLimit ?? undefined);
	const counter = $derived(
		limit === undefined ? undefined : getCharacterCountState(text.length, limit)
	);
	const status = $derived(counter?.isOverLimit ? 'error' : validationStatus);

	const describedBy = $derived(
		[fromFormControl['aria-describedby'], counter && limitId, counter?.isOverLimit && countId]
			.filter(Boolean)
			.join(' ') || undefined
	);

	const textareaStyle = $derived(
		[
			// The stylesheet has the default.
			autoSize && cols !== DEFAULT_TEXTAREA_COLS && `--textarea-cols: ${cols}`,
			minHeight !== undefined && `min-height: ${minHeight}px`,
			maxHeight !== undefined && `max-height: ${maxHeight}px`,
			style
		]
			.filter(Boolean)
			.join('; ') || undefined
	);
</script>

<TextInputBaseWrapper
	validationStatus={status}
	disabled={fromFormControl.disabled}
	{block}
	{contrast}
	class={className}
>
	<textarea
		{defaultValue}
		data-component="Textarea"
		data-resize={resize}
		data-auto-size={autoSize || undefined}
		aria-required={fromFormControl.required}
		aria-invalid={status === 'error' ? 'true' : 'false'}
		disabled={fromFormControl.disabled}
		{rows}
		{cols}
		{...rest}
		bind:this={ref}
		bind:value={
			// The server draws the value the textarea starts with.
			() => (BROWSER ? value : (value ?? defaultValue)), (next) => (value = next)
		}
		id={fromFormControl.id}
		aria-describedby={describedBy}
		class="TextArea"
		style={textareaStyle}></textarea>
</TextInputBaseWrapper>

{#if counter && limit !== undefined}
	<CharacterCount {counter} {limit} {limitId} {countId} data-component="Text" />
{/if}

<style>
	.TextArea {
		width: 100%;
		font-family: inherit;
		font-size: inherit;
		color: inherit;
		resize: both;
		background-color: transparent;
		border: 0;
		appearance: none;

		&:focus {
			outline: 0;
		}

		&[data-resize='none'] {
			resize: none;
		}

		&[data-resize='both'] {
			resize: both;
		}

		&[data-resize='horizontal'] {
			resize: horizontal;
		}

		&[data-resize='vertical'] {
			resize: vertical;
		}

		&[data-auto-size='true'] {
			field-sizing: content;
		}

		&:disabled {
			resize: none;
		}
	}

	/* Sized by its text, it takes no notice of its cols. */
	:global(:not([data-block])) > .TextArea[data-auto-size='true'] {
		box-sizing: border-box;
		width: calc(var(--textarea-cols, 30) * 1ch + 2 * var(--base-size-12));
		max-width: 100%;
	}
</style>
