<!-- A Popover inside another, with the caret of each. -->
<script lang="ts">
	import { Popover } from './index.js';
	import type { PopoverCaret } from './types.js';

	let { outer, inner }: { outer: PopoverCaret; inner: PopoverCaret } = $props();
</script>

<Popover open relative caret={outer}>
	<Popover.Content height="small">
		<Popover open relative caret={inner}>
			<div><Popover.Content height="small" data-testid="inner">Inner</Popover.Content></div>
		</Popover>
	</Popover.Content>
</Popover>
