import ProgressBarImpl from './ProgressBar.svelte';
import ProgressBarItem from './ProgressBarItem.svelte';

/** Primer's ProgressBar, with its part as `ProgressBar.Item`, as Primer exports it. */
export const ProgressBar: typeof ProgressBarImpl & {
	Item: typeof ProgressBarItem;
} = Object.assign(ProgressBarImpl, { Item: ProgressBarItem });
