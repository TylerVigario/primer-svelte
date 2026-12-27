<!-- A page with an AnchoredOverlay, and buttons outside of it. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from '../Button/Button.svelte';
	import AnchoredOverlay from './AnchoredOverlay.svelte';
	import type { AnchorAttributes, AnchoredOverlayProps } from './types.js';

	interface Props {
		/** How the app holds whether it is open. */
		way?: 'bind' | 'callbacks' | 'functions' | 'alone';
		open?: boolean;
		/** Has the app refuse to open or to close it. */
		refuses?: boolean;
		given?: Partial<AnchoredOverlayProps>;
		/** Attributes of the anchor. */
		button?: Record<string, unknown>;
		label?: string;
		/** Where the anchor is. */
		place?: string;
		/** Has the app draw the anchor itself. */
		detached?: boolean;
		/** Which settings name the second button inside as the first to focus. */
		focusSecond?: 'overlayProps' | 'focusTrapSettings';
		/** Which settings name the button outside as the one to focus in the end. */
		returnOutside?: 'overlayProps' | 'focusTrapSettings';
		/** Has a click on the button outside not count as one. */
		ignoresOutside?: boolean;
		/** Has a field outside keep the focus. */
		field?: boolean;
		/** The size of the content. */
		size?: [width: number, height: number];
		/** The height of what is above the anchor. */
		above?: number;
		told?: (what: string, ...details: unknown[]) => void;
		content?: Snippet;
		/** Is told the elements the app has bound. */
		refs?: (anchorRef?: HTMLElement | null, ref?: HTMLDivElement | null) => void;
	}

	let {
		way = 'bind',
		open = $bindable(false),
		refuses = false,
		given = {},
		button = {},
		label = 'Open',
		place = '',
		detached = false,
		focusSecond,
		returnOutside,
		ignoresOutside = false,
		field = false,
		size = [200, 60],
		above = 0,
		told,
		content,
		refs
	}: Props = $props();

	let anchorRef = $state<HTMLElement | null>();
	let ref = $state<HTMLDivElement | null>();
	$effect(() => refs?.(anchorRef, ref));

	let own = $state<HTMLButtonElement>();
	let second = $state<HTMLButtonElement>();
	let outside = $state<HTMLButtonElement>();
	let input = $state<HTMLInputElement>();

	const settings = $derived({
		...given,
		overlayProps: {
			role: 'dialog',
			'aria-label': 'Example',
			...(focusSecond === 'overlayProps' && { initialFocusRef: second }),
			...(returnOutside === 'overlayProps' && { returnFocusRef: outside }),
			...(ignoresOutside && { ignoreClickRefs: [outside] }),
			...given.overlayProps
		},
		focusTrapSettings: {
			...(focusSecond === 'focusTrapSettings' && { initialFocusRef: second }),
			...(returnOutside === 'focusTrapSettings' && { returnFocusRef: outside }),
			...given.focusTrapSettings
		},
		focusZoneSettings: {
			...(field && { activeDescendantFocus: input }),
			...given.focusZoneSettings
		},
		onOpen: (...how) => {
			told?.('open', ...how);
			if (way === 'callbacks' && !refuses) open = true;
		},
		onClose: (...how) => {
			told?.('close', ...how);
			if (way === 'callbacks' && !refuses) open = false;
		}
	} satisfies Partial<AnchoredOverlayProps>);
</script>

{#snippet anchorButton(anchor: AnchorAttributes)}
	<Button {...anchor} {...button}>{label}</Button>
{/snippet}
{#snippet inside()}
	{#if content}
		{@render content()}
	{:else}
		<div style:width="{size[0]}px" style:height="{size[1]}px" data-testid="content">
			<button>One</button><button bind:this={second}>Two</button><button>Three</button>
		</div>
	{/if}
{/snippet}

<button onclick={() => (open = true)}>elsewhere</button>
{#if field}<input bind:this={input} aria-label="Field" />{/if}
<div style:height="{above}px"></div>
<div style={place}>
	{#if detached}
		<button bind:this={own} onclick={() => (open = !open)}>own</button>
		<AnchoredOverlay {...settings} bind:open anchorRef={own} children={inside} bind:ref />
	{:else if way === 'bind'}
		<AnchoredOverlay
			{...settings}
			bind:open
			renderAnchor={anchorButton}
			children={inside}
			bind:anchorRef
			bind:ref
		/>
	{:else if way === 'functions'}
		<AnchoredOverlay
			{...settings}
			bind:open={() => open, (next) => (open = refuses ? open : next)}
			renderAnchor={anchorButton}
			children={inside}
		/>
	{:else if way === 'callbacks'}
		<AnchoredOverlay {...settings} {open} renderAnchor={anchorButton} children={inside} />
	{:else}
		<AnchoredOverlay {...settings} renderAnchor={anchorButton} children={inside} />
	{/if}
</div>
<button bind:this={outside} style="position: fixed; right: 0; bottom: 0">outside</button>
<p data-testid="app">{open}</p>
