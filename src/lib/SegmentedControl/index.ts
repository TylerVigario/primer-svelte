import SegmentedControlRoot from './SegmentedControl.svelte';
import SegmentedControlAction from './SegmentedControlAction.svelte';
import SegmentedControlButton from './SegmentedControlButton.svelte';
import SegmentedControlDivider from './SegmentedControlDivider.svelte';
import SegmentedControlIconButton from './SegmentedControlIconButton.svelte';

/** Primer's SegmentedControl, with its parts as `SegmentedControl.Button` and so on, as Primer exports it. */
export const SegmentedControl: typeof SegmentedControlRoot & {
	/** A segment with a label. */
	Button: typeof SegmentedControlButton;
	/** A segment with an icon in place of a label. */
	IconButton: typeof SegmentedControlIconButton;
	/** A line between segments, in the `subtle` variant and in the menu. */
	Divider: typeof SegmentedControlDivider;
	/** Something to do beside the segments, such as adding a view. Given to the control as its `action`. */
	Action: typeof SegmentedControlAction;
} = Object.assign(SegmentedControlRoot, {
	Button: SegmentedControlButton,
	IconButton: SegmentedControlIconButton,
	Divider: SegmentedControlDivider,
	Action: SegmentedControlAction
});
