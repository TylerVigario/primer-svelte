<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/SegmentedControl/SegmentedControlDivider.tsx, in github.com/primer/react.

	It leaves out nothing but Primer's `__SLOT__` marker, by which Primer's control finds it among its children.
-->
<!--
	@component
	A line between segments, which is drawn in the `subtle` variant and in the menu.
-->
<script lang="ts">
	import { getSegmentedControlContext, type Divider } from './SegmentedControlContext.js';
	import type { SegmentedControlDividerProps } from './types.js';

	let { class: className, style }: SegmentedControlDividerProps = $props();

	const context = getSegmentedControlContext('SegmentedControl.Divider');

	const divider: Divider = {
		kind: 'divider',
		get class() {
			return className ?? undefined;
		},
		get style() {
			return style;
		}
	};
	context.claimPlace(divider);
</script>

<li
	aria-hidden="true"
	class={className}
	data-component="SegmentedControl.Divider"
	{style}
	{@attach (item: Element) => context.parts.add(item, divider)}
></li>
