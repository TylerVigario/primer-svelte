import TextInputImpl from './TextInput.svelte';
import TextInputAction from './TextInputAction.svelte';

/**
 * Primer's TextInput, with its part as `TextInput.Action`, as Primer exports it. It leaves out Primer's
 * `__SLOT__` marker, by which Primer's FormControl finds the input among its children.
 */
export const TextInput: typeof TextInputImpl & {
	Action: typeof TextInputAction;
} = Object.assign(TextInputImpl, { Action: TextInputAction });
