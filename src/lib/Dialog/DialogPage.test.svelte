<!--
	A page with a button that opens a dialog, which its close button, Escape and a press on the backdrop close
	unless `refuses`. It logs what the dialog says, and what is pressed in it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ActionList } from '../ActionList/index.js';
	import { ActionMenu } from '../ActionMenu/index.js';
	import AnchoredOverlay from '../AnchoredOverlay/AnchoredOverlay.svelte';
	import AriaStatus from '../live-region/AriaStatus.svelte';
	import Overlay from '../Overlay/Overlay.svelte';
	import { Dialog } from './index.js';
	import type { DialogButtonProps, DialogCloseGesture, DialogProps } from './types.js';

	let {
		own,
		holds = [],
		words,
		buttons,
		refuses = false,
		opened = false,
		tall = false,
		fromMenu = false,
		fromOverlay = false,
		returnsTo = false,
		startsAt = false,
		log = () => {},
		children
	}: {
		own?: Partial<DialogProps>;
		/** What is in the dialog. */
		holds?: (
			| 'field'
			| 'form'
			| 'file'
			| 'method'
			| 'menu'
			| 'overlay'
			| 'placed'
			| 'status'
			| 'inner'
			| 'step'
		)[];
		words?: string;
		/** The buttons of its footer, each of which closes it. */
		buttons?: Partial<DialogButtonProps>[];
		refuses?: boolean;
		/** Whether the dialog, and the one in it, are open from the start. */
		opened?: boolean;
		/** Whether the page is higher than the window. */
		tall?: boolean;
		/** Whether a menu's item opens it. */
		fromMenu?: boolean;
		/** Whether a button in an overlay opens it. */
		fromOverlay?: boolean;
		returnsTo?: boolean;
		startsAt?: boolean;
		log?: (said: string) => void;
		children?: Snippet;
	} = $props();

	// What each is as the test starts.
	// svelte-ignore state_referenced_locally
	let isOpen = $state(opened);
	// svelte-ignore state_referenced_locally
	let isInnerOpen = $state(opened);
	let isOverlayOpen = $state(false);
	let step = $state(1);
	let other = $state<HTMLElement>();
	let field = $state<HTMLElement>();

	const footerButtons = $derived(
		buttons?.map((button) => ({
			content: '',
			onclick: () => {
				log(`pressed ${String(button.content)}`);
				if (holds.includes('inner')) isInnerOpen = true;
				else isOpen = false;
			},
			...button
		}))
	);
</script>

<div id="page">
	{#if fromMenu}
		<ActionMenu>
			<ActionMenu.Button>Actions</ActionMenu.Button>
			<ActionMenu.Overlay>
				<ActionList>
					<ActionList.Item onSelect={() => (isOpen = true)}>Rename</ActionList.Item>
				</ActionList>
			</ActionMenu.Overlay>
		</ActionMenu>
	{:else if fromOverlay}
		<AnchoredOverlay bind:open={isOverlayOpen}>
			{#snippet renderAnchor(attributes)}<button type="button" {...attributes}>
					Filter
				</button>{/snippet}
			<button type="button" onclick={() => (isOpen = true)}>Open</button>
		</AnchoredOverlay>
	{:else}
		<button type="button" onclick={() => (isOpen = true)}>Open</button>
	{/if}
	<button type="button" bind:this={other} onclick={() => log('pressed behind')}>Behind</button>
	{#if tall}<div style:height="3000px">Tall</div>{/if}
</div>

{#if isOpen}
	<Dialog
		title="Rename the branch"
		{...own}
		{...footerButtons && { footerButtons }}
		onClose={(gesture: DialogCloseGesture) => {
			log(gesture);
			if (!refuses) isOpen = false;
		}}
		returnFocusRef={returnsTo ? other : undefined}
		initialFocusRef={startsAt ? field : undefined}
	>
		{words}
		{#if holds.includes('field')}<input aria-label="Name" bind:this={field} />{/if}
		{#if holds.includes('form')}
			<form
				id="form"
				onsubmit={(event) => {
					event.preventDefault();
					log('submitted');
				}}
			>
				<input aria-label="Name" />
			</form>
		{/if}
		{#if holds.includes('file')}<input type="file" aria-label="File" />{/if}
		{#if holds.includes('method')}
			<form method="dialog"><button>Send</button></form>
		{/if}
		{#if holds.includes('menu')}
			<ActionMenu>
				<ActionMenu.Button>Menu</ActionMenu.Button>
				<ActionMenu.Overlay>
					<ActionList>
						<ActionList.Item onSelect={() => log('chose One')}>One</ActionList.Item>
						<ActionList.Item>
							A second item, whose name is wider than a small dialog is
						</ActionList.Item>
					</ActionList>
				</ActionMenu.Overlay>
			</ActionMenu>
		{/if}
		{#if holds.includes('overlay')}
			<AnchoredOverlay open>
				{#snippet renderAnchor(attributes)}<button type="button" {...attributes}>
						More
					</button>{/snippet}
				<button type="button">In the overlay</button>
			</AnchoredOverlay>
		{/if}
		{#if holds.includes('placed')}
			<Overlay
				role="none"
				top={40}
				left={8}
				returnFocusRef={field}
				onEscape={() => {}}
				onClickOutside={() => {}}
			>
				<button type="button">Placed</button>
			</Overlay>
		{/if}
		{#if holds.includes('status')}
			<button type="button" onclick={() => (step = 2)}>Send</button>
			<AriaStatus>{step === 2 ? 'Sent' : ''}</AriaStatus>
		{/if}
		{#if holds.includes('step') && step === 1}
			<button type="button" onclick={() => (step = 2)}>Next</button>
		{/if}
		{#if holds.includes('step') && step === 2}
			<Dialog.Buttons buttons={[{ content: 'Back' }, { content: 'Finish', autofocus: true }]} />
		{/if}
		{#if holds.includes('inner')}
			<button type="button" onclick={() => (isInnerOpen = true)}>Open another</button>
			{#if isInnerOpen}
				<Dialog
					title="Another"
					width="small"
					onClose={(gesture: DialogCloseGesture) => {
						log(`another ${gesture}`);
						isInnerOpen = false;
					}}
				/>
			{/if}
		{/if}
		{@render children?.()}
	</Dialog>
{/if}
