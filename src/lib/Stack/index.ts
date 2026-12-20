import StackImpl from './Stack.svelte';
import StackItem from './StackItem.svelte';

/** Primer's Stack, with its item as `Stack.Item`, as Primer exports it. */
export const Stack: typeof StackImpl & { Item: typeof StackItem } = Object.assign(StackImpl, {
	Item: StackItem
});
