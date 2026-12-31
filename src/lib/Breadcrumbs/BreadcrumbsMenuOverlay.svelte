<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): OverflowMenuOverlay in
	packages/react/src/Breadcrumbs/Breadcrumbs.tsx, with its rules in Breadcrumbs.module.css, in
	github.com/primer/react.

	It departs from Primer in that:
	- it closes as one of its links is followed. Primer's stays open (primer/react issue 9589).
	- it scrolls where it has more links than there is room for below it. Primer's cuts them off (issue 9591).
	- it stays on the page where its button is near the end of a narrow one. Primer's goes over the edge
	  (issue 9592).
	- it has an outline in forced colors, such as a Windows contrast theme, as Primer's other overlays have
	  (issue 9593).
	- a crumb that has an `aria-current` in the row has it here too (issue 9594).
-->
<!--
	@component
	The list of the crumbs that there is no room for. It is there only while it is open.
-->
<script lang="ts">
	import { ActionList } from '../ActionList/index.js';
	import { useOnEscapePress } from '../internal/hooks/useOnEscapePress.svelte.js';
	import { useOnOutsideClick } from '../internal/hooks/useOnOutsideClick.svelte.js';
	import type { Crumb } from './BreadcrumbsContext.js';

	type ClickEvent = MouseEvent & { currentTarget: HTMLAnchorElement };

	let {
		crumbs,
		button,
		ref = $bindable(),
		onClose
	}: {
		crumbs: readonly (readonly [item: Element, crumb: Crumb])[];
		/** The button that opens and closes it. */
		button: HTMLElement | null | undefined;
		ref: HTMLElement | null | undefined;
		/** Called as it is to close, and with whether the button is to have the focus. */
		onClose: (returnsFocus: boolean) => void;
	} = $props();

	useOnEscapePress(
		() => true,
		(event) => {
			event.preventDefault();
			onClose(true);
		}
	);

	useOnOutsideClick({
		active: () => true,
		container: () => ref,
		ignored: () => [button],
		onClickOutside: () => onClose(false)
	});

	// The room it keeps between it and the edges of the page, and the least height it scrolls in.
	const MARGIN = 8;
	const LEAST_HEIGHT = 160;

	/** Keeps it on the page. */
	function place(overlay: HTMLElement) {
		overlay.style.translate = '';
		const { clientWidth, clientHeight } = document.documentElement;
		const { left, right, top } = overlay.getBoundingClientRect();
		let move = 0;
		if (right > clientWidth) move = Math.max(clientWidth - MARGIN - right, -left);
		else if (left < 0) move = Math.min(MARGIN - left, clientWidth - right);
		overlay.style.translate = move ? `${move}px` : '';
		overlay.style.maxHeight = `${Math.max(clientHeight - MARGIN - top, LEAST_HEIGHT)}px`;
	}

	$effect(() => {
		if (crumbs.length && ref) place(ref);
	});
</script>

<svelte:window onresize={() => ref && place(ref)} />

<div bind:this={ref} class="MenuOverlay">
	<ActionList>
		{#each crumbs as [item, { element, attributes, children }] (item)}
			<ActionList.LinkItem
				as={element as 'a'}
				{...attributes}
				onclick={(event: ClickEvent) => {
					attributes.onclick?.(event);
					onClose(true);
				}}
			>
				{@render children?.()}
			</ActionList.LinkItem>
		{/each}
	</ActionList>
</div>

<style>
	@keyframes overlay-appear {
		0% {
			opacity: 0;
		}

		100% {
			opacity: 1;
		}
	}

	.MenuOverlay {
		position: absolute;
		z-index: 1;
		box-shadow: var(--shadow-floating-small);
		border-radius: var(--borderRadius-large);
		background-color: var(--overlay-bgColor);
		min-width: var(--overlay-width-xsmall);
		max-width: var(--overlay-width-small);
		overflow: auto;
		top: calc(var(--overlay-offset) + var(--control-small-size));

		@media (prefers-reduced-motion: no-preference) {
			animation: overlay-appear 200ms cubic-bezier(0.33, 1, 0.68, 1);
		}

		@media (forced-colors: active) {
			/* Support for Windows high contrast https://sarahmhigley.com/writing/whcm-quick-tips */
			outline: solid 1px transparent;
		}
	}
</style>
