import LabelGroupImpl from './LabelGroup.svelte';
import LabelGroupItem from './LabelGroupItem.svelte';

/** Primer's LabelGroup, with the element around each label as `LabelGroup.Item`. */
export const LabelGroup: typeof LabelGroupImpl & {
	/** One of the labels. */
	Item: typeof LabelGroupItem;
} = Object.assign(LabelGroupImpl, { Item: LabelGroupItem });
