<!-- A page with a button that opens an Overlay, one that opens inside it, and buttons outside of them. -->
<script lang="ts">
	import type { OverlayCase } from '../../testing/OverlayMarkup.js';
	import Overlay from './Overlay.svelte';

	interface Props {
		open?: boolean;
		overlay?: OverlayCase;
		inner?: OverlayCase;
		/** Has the overlay focus its second button as it opens. */
		focusConfirm?: boolean;
		/** Has a click on the button that opens it count as one outside. */
		countTrigger?: boolean;
		/** The button it hands focus back to. */
		returnTo?: 'trigger' | 'outside' | 'none';
		told?: (what: string, event: Event) => void;
		onclose?: () => void;
	}

	let {
		open = $bindable(false),
		overlay = {},
		inner = {},
		focusConfirm = false,
		countTrigger = false,
		returnTo = 'trigger',
		told,
		onclose
	}: Props = $props();

	let innerOpen = $state(false);
	let trigger = $state<HTMLButtonElement>();
	let outside = $state<HTMLButtonElement>();
	let confirm = $state<HTMLButtonElement>();
	let more = $state<HTMLButtonElement>();

	function close() {
		open = false;
		onclose?.();
	}
</script>

<p>Some text</p>
<button bind:this={trigger} onclick={() => (open = !open)}>open overlay</button>
<button bind:this={outside} style="position: fixed; right: 16px; bottom: 16px">outside</button>

{#if open}
	<Overlay
		role="dialog"
		aria-label="Outer"
		width="small"
		initialFocusRef={focusConfirm ? confirm : undefined}
		returnFocusRef={{ trigger, outside, none: undefined }[returnTo]}
		ignoreClickRefs={countTrigger ? undefined : [trigger]}
		onEscape={(event: KeyboardEvent) => {
			told?.('outer escape', event);
			close();
		}}
		onClickOutside={(event: MouseEvent) => {
			told?.('outer click', event);
			close();
		}}
		top={100}
		{...overlay}
	>
		<p>Are you sure?</p>
		<button onclick={close}>Cancel</button>
		<button bind:this={confirm} onclick={close}>Confirm</button>
		<input
			aria-label="Name"
			onkeydown={(event) => {
				if (event.key === 'Escape') event.preventDefault();
			}}
		/>
		<button bind:this={more} onclick={() => (innerOpen = true)}>More</button>
		{#if innerOpen}
			<Overlay
				role="dialog"
				aria-label="Inner"
				returnFocusRef={more}
				onEscape={(event: KeyboardEvent) => {
					told?.('inner escape', event);
					innerOpen = false;
				}}
				onClickOutside={(event: MouseEvent) => {
					told?.('inner click', event);
					innerOpen = false;
				}}
				top={200}
				left={300}
				{...inner}
			>
				<button>Inner button</button>
			</Overlay>
		{/if}
	</Overlay>
{/if}
