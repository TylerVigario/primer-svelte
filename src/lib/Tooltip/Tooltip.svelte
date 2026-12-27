<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Tooltip in
	packages/react/src/TooltipV2/Tooltip.tsx, in github.com/primer/react.

	It leaves out TooltipContext, which tells an IconButton inside it that it has a tooltip. No ported
	component asks.

	It departs from Primer in that:
	- its children is a snippet that draws the trigger, and is given the attributes to spread on it.
	  Primer's adds them to a copy of the element inside it, which Svelte has no way to do. So a trigger
	  with a description of its own names both, where Primer's copy does, and it warns of one that
	  doesn't.
	- it opens, closes and is placed as said in useTooltip.svelte.ts, and drawn as in
	  TooltipPopup.svelte.
	- its ref is a bindable prop, where React forwards a ref.
-->
<!--
	@component
	Text that names or describes a button, or another interactive element, shown while the pointer or
	the keyboard's focus is on it.

	```svelte
	<Tooltip text="Copies the link">
		{#snippet children(trigger)}<button {...trigger}>Copy</button>{/snippet}
	</Tooltip>
	```
-->
<script lang="ts">
	import { attachRef } from '../internal/utils/attachRef.js';
	import { warning } from '../internal/utils/warning.js';
	import { getKeybindingHints } from './keybindingHints.js';
	import { setTooltipContext } from './TooltipContext.js';
	import TooltipPopup from './TooltipPopup.svelte';
	import type { TooltipProps } from './types.js';
	import { useTooltip } from './useTooltip.svelte.js';

	let {
		direction = 's',
		text,
		type = 'description',
		children,
		id,
		keybindingHint,
		delay = 'short',
		_privateDisableTooltip = false,
		ref = $bindable(),
		...rest
	}: TooltipProps = $props();

	const generatedId = $props.id();
	const hasText = $derived(typeof text === 'string' && text.trim().length > 0);

	let open = $state(false);

	const tooltip = useTooltip({
		get id() {
			return id ?? generatedId;
		},
		get type() {
			return type;
		},
		get direction() {
			return direction;
		},
		get delay() {
			return delay;
		},
		get disabled() {
			return _privateDisableTooltip;
		},
		get hasContent() {
			return hasText || getKeybindingHints(keybindingHint).length > 0;
		},
		get open() {
			return open;
		},
		set open(next) {
			open = next;
		}
	});

	setTooltipContext({
		tooltip,
		get id() {
			return id;
		},
		generatedId
	});

	const attachedRef = attachRef<HTMLElement>((drawn) => {
		ref = drawn;
		for (const name of ['aria-describedby', 'aria-labelledby'] as const) {
			const given = tooltip.triggerAttributes[name];
			warning(
				drawn && given && !drawn.getAttribute(name)?.split(/\s+/).includes(given),
				`The \`Tooltip\` component's trigger has another ${name} than the one it is given. Name both: ${name}="its-own {trigger['${name}']}".`
			);
		}
	});
</script>

{#snippet content()}{text}{/snippet}

<!-- No whitespace between the two, which would show after the trigger. -->
<!-- prettier-ignore -->
{@render children({ ...tooltip.triggerAttributes, ...attachedRef })}<TooltipPopup
	{direction}
	{keybindingHint}
	{...rest}
	children={hasText ? content : undefined}
/>
