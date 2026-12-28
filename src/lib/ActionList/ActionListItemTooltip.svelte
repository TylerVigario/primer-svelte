<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ConditionalTooltip in
	packages/react/src/ActionList/Item.tsx, in github.com/primer/react.

	It departs from Primer in that it is drawn beside the button it is for. Primer's is drawn around it,
	so the button is drawn again as it comes and goes, and loses the focus.
-->
<!--
	@component
	The whole of an item's description, while it is cut short. It is hidden from screen readers, which are
	told the description by the item.
-->
<script lang="ts">
	import { setTooltipContext } from '../Tooltip/TooltipContext.js';
	import TooltipPopup from '../Tooltip/TooltipPopup.svelte';
	import { useTooltip } from '../Tooltip/useTooltip.svelte.js';

	let { button, text }: { button: HTMLElement; text: string } = $props();

	const generatedId = $props.id();
	let open = $state(false);

	const tooltip = useTooltip({
		id: generatedId,
		type: 'description',
		direction: 'e',
		delay: 'medium',
		disabled: false,
		hasContent: true,
		get open() {
			return open;
		},
		set open(next) {
			open = next;
		}
	});
	setTooltipContext({ tooltip, id: undefined, generatedId });

	$effect(() => tooltip.attachTrigger(button));
</script>

<TooltipPopup direction="e">{text}</TooltipPopup>
