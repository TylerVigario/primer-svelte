<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/TextInput/TextInput.tsx and TextInput.module.css, with the components
	TextInputInnerVisualSlot and UnstyledTextInput, in github.com/primer/react.

	It leaves out:
	- `icon`, which Primer has deprecated for leadingVisual.
	- `as`, which Primer types but doesn't read.

	It departs from Primer in that:
	- its count follows a form's reset, what was typed before the page hydrated, and a characterLimit
	  given later. Primer's stays as it was (primer/react issue 9395).
	- one focused before the page hydrated is outlined, with a trailingAction too. Primer's then isn't
	  (issue 9406).
	- a trailingAction can move the focus. Primer's input takes it back (issue 9396).
	- a characterLimit of 0 is a limit. Primer draws a 0 beside the input instead (issue 9403).
	- screen readers are told how many characters are over the limit along with what describes the input.
	  Primer has this in its Textarea after 38.50.0 (primer/react pull request 9182), and in pull request
	  9282 for this one.
	- what the app describes the input by comes first, then what a FormControl does, as in the port's other
	  inputs, and its limit after its visuals. Primer has the limit first.
	- it draws no div, which ends the paragraph an input is in. Primer does with loading or a
	  characterLimit (issue 9404).
	- its text doesn't move, nor its box shrink, as it starts to load after `loading` was false. Primer's
	  text moves by 4 pixels, and its box shrinks by 8 (issue 9405).
	- its spinner is at the end of the trailingVisual in right-to-left text too.
	- its visuals and its action are snippets, or a string for a visual, where Primer's are components or
	  elements.
	- its value can be bound with `bind:value`, where Primer takes it one way, as React has no two-way
	  binding. As with Svelte's own input, one given a value can still be typed in.
	- in a FormControl, it takes the id, disabled, required and aria-describedby that Primer's
	  FormControl hands it from the FormControl's context, and warns of what Primer's FormControl warns
	  of. It takes no validationStatus from the FormControl's validation message, and warns when it has
	  none of its own beside one.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are Input, Box and so on, where Primer's CSS modules give them hashed names, and
	  Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A field for a line of text.

	```svelte
	<FormControl>
		<FormControl.Label>Name</FormControl.Label>
		<TextInput bind:value={name} />
	</FormControl>
	```
-->
<script lang="ts">
	import { BROWSER } from 'esm-env';
	import type { Snippet } from 'svelte';
	import type { MouseEventHandler } from 'svelte/elements';
	import InternalVisuallyHidden from '../_VisuallyHidden.svelte';
	import {
		formControlInputProps,
		getFormControlContext,
		warnOfFieldInput
	} from '../FormControl/FormControlContext.js';
	import TextInputWrapper from '../internal/components/TextInputWrapper/TextInputWrapper.svelte';
	import {
		characters,
		getCharacterCountState,
		SCREEN_READER_DELAY
	} from '../internal/utils/characterCounter.js';
	import AriaStatus from '../live-region/AriaStatus.svelte';
	import { AlertFillIcon } from '../octicons/index.js';
	import Spinner from '../Spinner/Spinner.svelte';
	import type { TextInputProps } from './types.js';

	let {
		leadingVisual,
		trailingVisual,
		trailingAction,
		block,
		class: className,
		contrast,
		disabled: disabledProp,
		loading,
		loaderPosition = 'auto',
		loaderText = 'Loading',
		monospace,
		validationStatus,
		size,
		variant,
		width,
		minWidth,
		maxWidth,
		type = 'text',
		required: requiredProp,
		characterLimit,
		value = $bindable(),
		defaultValue,
		'data-component': dataComponent,
		ref = $bindable(),
		...rest
	}: TextInputProps = $props();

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

	// The element for this component's own use: an unbound ref is lost once the app spreads new props.
	let input: HTMLInputElement;
	let isInputFocused = $state(false);

	const uid = $props.id();
	const leadingVisualId = `${uid}-leading-visual`;
	const trailingVisualId = `${uid}-trailing-visual`;
	const loadingId = `${uid}-loading`;
	const limitId = `${uid}-character-limit`;
	const countId = `${uid}-character-count`;

	// Until it is on the page, and hands its binding what is in it, an input without a value has the one
	// it starts with.
	let isOnPage = $state(false);
	$effect(() => void (isOnPage = true));
	const text = $derived(String(value ?? (isOnPage ? undefined : defaultValue) ?? ''));
	const limit = $derived(characterLimit ?? undefined);
	const counter = $derived(
		limit === undefined ? undefined : getCharacterCountState(text.length, limit)
	);
	const status = $derived(counter?.isOverLimit ? 'error' : validationStatus);

	// Whether it may load at all, and so keeps room for the spinner.
	const mayLoad = $derived(typeof loading === 'boolean');
	const loadsFirst = $derived(
		Boolean(
			loading &&
			(loaderPosition === 'leading' || (loaderPosition === 'auto' && Boolean(leadingVisual)))
		)
	);
	const loadsLast = $derived(Boolean(loading) && !loadsFirst);

	const describedBy = $derived(
		[
			fromFormControl['aria-describedby'],
			leadingVisual && leadingVisualId,
			trailingVisual && trailingVisualId,
			loading && loadingId,
			counter && limitId,
			counter?.isOverLimit && countId
		]
			.filter(Boolean)
			.join(' ') || undefined
	);

	const focusInput: MouseEventHandler<HTMLElement> = ({ currentTarget: box, target }) => {
		if (target === input) {
			// A date or a time has parts, each of which takes the focus.
			if (!['date', 'time', 'datetime-local'].includes(type ?? '')) input.focus();
			return;
		}
		// What was pressed in the box may have moved the focus out of it.
		const { activeElement } = box.getRootNode() as Document | ShadowRoot;
		const hasMovedFocus =
			target !== box &&
			activeElement &&
			!activeElement.contains(box) &&
			!box.contains(activeElement);
		if (!hasMovedFocus) input.focus();
	};
</script>

{#snippet words(content: Snippet | string)}
	{#if typeof content === 'string'}{content}{:else}{@render content()}{/if}
{/snippet}

{#snippet visual(
	part: 'LeadingVisual' | 'TrailingVisual',
	content: Snippet | string | undefined,
	loads: boolean,
	id: string
)}
	{#if mayLoad}
		<span class="TextInput-icon" data-component="TextInput.{part}">
			<span class="Box" {id}>
				{#if content}
					<span class={loads ? 'SpinnerHidden' : 'SpinnerVisible'}>{@render words(content)}</span>
				{/if}
				<Spinner
					srText={null}
					class={[
						loads ? 'SpinnerVisible' : 'SpinnerHidden',
						content && 'Spinner',
						content && part === 'LeadingVisual' && 'SpinnerLeading'
					]}
					size={content ? undefined : 'small'}
				/>
			</span>
		</span>
	{:else if content}
		<span class="TextInput-icon" {id} aria-hidden="true" data-component="TextInput.{part}">
			{@render words(content)}
		</span>
	{/if}
{/snippet}

<TextInputWrapper
	{block}
	class={[className, 'TextInput-wrapper']}
	validationStatus={status}
	{contrast}
	disabled={fromFormControl.disabled}
	{monospace}
	{size}
	{width}
	{minWidth}
	{maxWidth}
	{variant}
	hasLeadingVisual={Boolean(leadingVisual) || loadsFirst}
	hasTrailingVisual={Boolean(trailingVisual) || mayLoad}
	hasTrailingAction={Boolean(trailingAction)}
	{isInputFocused}
	onclick={focusInput}
	aria-busy={Boolean(loading)}
>
	{#if leadingVisual || loadsFirst}
		{@render visual('LeadingVisual', leadingVisual, loadsFirst, leadingVisualId)}
	{/if}
	<input
		disabled={fromFormControl.disabled}
		aria-required={fromFormControl.required}
		aria-invalid={status === 'error' ? 'true' : undefined}
		{defaultValue}
		{...{ type }}
		{...rest}
		bind:this={
			() => input,
			(drawn) => {
				input = drawn;
				ref = drawn;
			}
		}
		bind:value={
			// The server draws the value the input starts with.
			() => (BROWSER ? value : (value ?? defaultValue)), (next) => (value = next)
		}
		bind:focused={isInputFocused}
		id={fromFormControl.id}
		aria-describedby={describedBy}
		class="Input"
		data-component={dataComponent ?? 'input'}
	/>
	{#if loading}<InternalVisuallyHidden id={loadingId}>{loaderText}</InternalVisuallyHidden>{/if}
	{@render visual('TrailingVisual', trailingVisual, loadsLast, trailingVisualId)}
	{@render trailingAction?.()}
</TextInputWrapper>

{#if counter && limit !== undefined}
	<InternalVisuallyHidden>
		<AriaStatus as="span" delayMs={SCREEN_READER_DELAY}>{counter.message}</AriaStatus>
	</InternalVisuallyHidden>
	<InternalVisuallyHidden id={limitId}>
		You can enter up to {limit}
		{characters(limit)}
	</InternalVisuallyHidden>
	<span
		aria-hidden="true"
		id={countId}
		class={['CharacterCounter', { 'CharacterCounter--error': counter.isOverLimit }]}
		data-component="TextInput.CharacterCounter"
		data-size="small"
	>
		{#if counter.isOverLimit}<AlertFillIcon size={16} />{/if}
		{counter.message}
	</span>
{/if}

<style>
	/* UnstyledTextInput.module.css */
	.Input {
		width: 100%;
		font-family: inherit;
		font-size: inherit;
		color: inherit;
		background-color: transparent;
		border: 0;
		appearance: none;

		&:focus {
			outline: 0;
		}
	}

	/* TextInputInnerVisualSlot.module.css */
	.Box {
		position: relative;
		display: flex;

		:global(.Spinner) {
			position: absolute;
			top: 0;
			max-width: 100%;
			height: 100%;
			inset-inline-end: 0;
		}

		:global(.SpinnerLeading) {
			inset-inline-start: 0;
		}

		:global(.SpinnerHidden) {
			visibility: hidden;
		}

		:global(.SpinnerVisible) {
			visibility: visible;
		}
	}

	/* TextInput.module.css, with the rule for small text of Text.module.css */
	.CharacterCounter {
		display: flex;
		align-items: center;
		gap: var(--control-xsmall-gap);
		font-size: var(--text-body-size-small);
		line-height: var(--text-body-lineHeight-small);
		color: var(--fgColor-muted);
	}

	.CharacterCounter--error {
		color: var(--fgColor-danger);
	}
</style>
