<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Autocomplete/AutocompleteInput.tsx, in github.com/primer/react.

	It leaves out:
	- `openOnFocus`, which Primer has deprecated.
	- `as`, which takes another component than a TextInput. Primer has it for a TextInputWithTokens, which
	  the port leaves out.

	It departs from Primer where Primer's:
	- loses the last letter of a word that was typed in full, once the focus leaves it (4289).
	- loses what completes a word once the focus leaves it, where End or the right arrow key took it
	  (9671).
	- writes into the field while an input method composes a word there, which breaks the word up, and
	  takes the arrow keys and Escape from the input method (9668).
	- moves the caret to the end after a letter in the middle (9670).
	- completes a word only where its capitals are the item's, though it finds the item (9673).
	- opens where it can only be read, and is changed by what is chosen (9674).
	- shows nothing of a `defaultValue`, and keeps what was typed as its form is reset (9675).
	- is emptied with Escape, and with the item that is taken back, while the app's value stays (9672).
	- shows the text of a chosen item while the app's value is still what was typed, without an
	  `onSelectedChange` (9672).
	- refers to a listbox that isn't there, in `aria-controls`, while the menu is closed or has nothing to
	  choose from (9155).
-->
<!--
	@component
	The field of an Autocomplete.
-->
<script lang="ts">
	import { on } from 'svelte/events';
	import type { FocusEventHandler, KeyboardEventHandler } from 'svelte/elements';
	import { getFormControlContext } from '../FormControl/FormControlContext.js';
	import { isComposing } from '../internal/utils/isComposing.js';
	import TextInput from '../TextInput/TextInput.svelte';
	import { autocompleteOf } from './AutocompleteContext.svelte.js';
	import type { AutocompleteInputProps } from './types.js';

	let {
		id,
		readonly,
		onblur,
		onkeydown,
		onkeypress,
		value = $bindable(),
		ref = $bindable(),
		...rest
	}: AutocompleteInputProps = $props();

	const autocomplete = autocompleteOf('Autocomplete.Input');
	const isInFormControl = getFormControlContext() !== undefined;

	const text = $derived(String(value ?? ''));
	/** What was typed last, if it asks for the rest. */
	let started = $state<string>();

	const isAtEnd = (input: HTMLInputElement) => input.selectionStart === input.value.length;
	const startsWith = (whole: string, start: string) =>
		whole.slice(0, start.length).toLowerCase() === start.toLowerCase();

	/** What the input shows while it has the focus, where that is more than was typed. */
	const suggestion = $derived.by(() => {
		const candidate = autocomplete.list?.candidate;
		if (candidate === undefined || !startsWith(candidate, text)) return;
		if (autocomplete.isMenuDirectlyActivated) return candidate;
		if (text && started === text) return text + candidate.slice(text.length);
	});

	$effect.pre(() => {
		const field = {
			get text() {
				return text;
			},
			take(next: string) {
				setValue(next);
				const { input } = autocomplete;
				// What completed the text may be the text now, and is selected no longer.
				if (input && input.selectionStart !== null) input.selectionStart = input.value.length;
			}
		};
		autocomplete.field = field;
		return () => {
			if (autocomplete.field === field) autocomplete.field = undefined;
		};
	});

	/** Whether the text comes with a key that asks for the rest, and not from a form that is reset. */
	let typing: { asksForRest: boolean } | undefined;
	let isComposed = false;

	function setValue(next: typeof value) {
		value = next;
		autocomplete.isMenuDirectlyActivated = false;
		if (!typing) return;
		started = typing.asksForRest ? String(next) : undefined;
		autocomplete.isOpen = true;
		typing = undefined;
	}

	$effect(() => {
		const { input } = autocomplete;
		if (!input) return;
		let waiting: ReturnType<typeof setTimeout> | undefined;
		// Before the binding has the text, as the browser may draw between two handlers of an event.
		const capture = { capture: true };
		const ends = [
			on(
				input,
				'input',
				(event) => {
					const { inputType = '' } = event as InputEvent;
					const isTyped = !isComposed && !/^(delete|history)/.test(inputType);
					typing = { asksForRest: isTyped && isAtEnd(input) };
				},
				capture
			),
			// A text written into the input while a word is composed there breaks the word up.
			on(input, 'compositionstart', () => (isComposed = true)),
			on(input, 'compositionend', () => {
				isComposed = false;
				// Once its last `input` has come, which Firefox sends after this.
				waiting = setTimeout(() => {
					if (!isComposed && isAtEnd(input)) started = text;
				});
			}),
			on(
				input,
				'keydown',
				(event) => {
					// They choose among what the input method offers, and the focus zone would take them.
					if (isComposing(event) && /^Arrow(Up|Down)$/.test(event.key))
						event.stopImmediatePropagation();
				},
				capture
			),
			// The rest is taken by moving the caret, which leaves it there and no longer selected.
			on(document, 'selectionchange', () => {
				const isTaken = suggestion !== undefined && input.value === suggestion;
				if (isTaken && input.selectionStart === input.selectionEnd) setValue(suggestion);
			})
		];
		return () => {
			clearTimeout(waiting);
			for (const end of ends) end();
		};
	});

	// After the input's own binding has drawn what was typed.
	$effect(() => {
		const { input } = autocomplete;
		const typed = text;
		// An input of a type such as `email` has no selection, and so can't show which part was typed.
		if (!input || input.selectionStart === null) return;
		if (suggestion !== undefined && input.value !== suggestion) {
			input.value = suggestion;
			input.setSelectionRange(typed.length, suggestion.length);
		} else if (suggestion === undefined && input.value !== typed) input.value = typed;
	});

	const handleBlur: FocusEventHandler<HTMLInputElement> = (event) => {
		onblur?.(event);
		const { relatedTarget } = event;
		const listbox = document.getElementById(autocomplete.listboxId);
		if (relatedTarget && listbox?.contains(relatedTarget as Node)) return;
		autocomplete.isOpen = false;
	};

	const handleKeydown: KeyboardEventHandler<HTMLInputElement> = (event) => {
		onkeydown?.(event);
		if (readonly || isComposing(event)) return;
		if (event.key === 'Escape') {
			setValue('');
		} else if (!event.altKey && /^Arrow(Up|Down)$/.test(event.key)) {
			// Keeps the caret where it is.
			event.preventDefault();
			autocomplete.isOpen = true;
		}
	};

	const handleKeypress: KeyboardEventHandler<HTMLInputElement> = (event) => {
		onkeypress?.(event);
		// Its form isn't sent with the key that chooses an item.
		if (event.key === 'Enter' && autocomplete.list?.press(event)) event.preventDefault();
	};
</script>

<TextInput
	aria-controls={autocomplete.hasListbox ? autocomplete.listboxId : autocomplete.menuId}
	aria-autocomplete="both"
	role="combobox"
	aria-expanded={autocomplete.isOpen}
	aria-haspopup="listbox"
	aria-owns={autocomplete.hasListbox ? autocomplete.listboxId : autocomplete.menuId}
	autocomplete="off"
	{...rest}
	id={id ?? autocomplete.givenId ?? (isInFormControl ? undefined : autocomplete.id)}
	{readonly}
	onblur={handleBlur}
	onkeydown={handleKeydown}
	onkeypress={handleKeypress}
	data-component="Autocomplete.Input"
	bind:value={() => value, setValue}
	bind:ref={
		() => ref,
		(drawn) => {
			autocomplete.input = drawn;
			ref = drawn;
		}
	}
/>
