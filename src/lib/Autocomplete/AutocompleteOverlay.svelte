<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Autocomplete/AutocompleteOverlay.tsx and AutocompleteOverlay.module.css, in
	github.com/primer/react.

	It leaves out `overlayProps`, which Primer has deprecated for the props themselves.

	It departs from Primer where Primer's:
	- takes the focus back to the field as Tab leaves it, so that it takes two to go on (9669).
	- closes with a click in its own field (9676).
	- stays open, where the app has its own `onEscape` or `onClickOutside`, unless that closes it, which
	  the app can't do.
	- starts at the left of the field in right-to-left text (9360).
-->
<!--
	@component
	What opens beside the field of an Autocomplete, for its menu.
-->
<script lang="ts">
	import { useAnchoredPosition } from '../internal/hooks/useAnchoredPosition.svelte.js';
	import Overlay from '../Overlay/Overlay.svelte';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import { autocompleteOf } from './AutocompleteContext.svelte.js';
	import type { AutocompleteOverlayProps } from './types.js';

	let {
		menuAnchorRef,
		ignoreClickRefs = [],
		onClickOutside,
		onEscape,
		class: className,
		children,
		ref = $bindable(),
		...rest
	}: AutocompleteOverlayProps = $props();

	const autocomplete = autocompleteOf('Autocomplete.Overlay');

	const anchored = useAnchoredPosition({
		get anchor() {
			return autocomplete.isOpen ? (menuAnchorRef ?? autocomplete.input) : undefined;
		},
		get floating() {
			return autocomplete.overlay;
		}
	});
</script>

{#if autocomplete.isOpen}
	<Overlay
		top={anchored.position?.top}
		left={anchored.position?.left}
		preventFocusOnOpen
		preventFocusOnClose
		{...rest}
		returnFocusRef={autocomplete.input}
		ignoreClickRefs={[autocomplete.input, ...ignoreClickRefs]}
		onClickOutside={(event: MouseEvent) => {
			autocomplete.isOpen = false;
			onClickOutside?.(event);
		}}
		onEscape={(event: KeyboardEvent) => {
			autocomplete.isOpen = false;
			onEscape?.(event);
		}}
		class={[className, 'AutocompleteOverlay']}
		data-component="Autocomplete.Overlay"
		bind:ref={
			() => ref,
			(drawn) => {
				autocomplete.overlay = drawn;
				ref = drawn;
			}
		}
	>
		{@render children?.()}
	</Overlay>
{:else}
	<!-- The menu is there while it is closed too, to say when it opens. -->
	<VisuallyHidden aria-hidden="true">{@render children?.()}</VisuallyHidden>
{/if}

<style>
	:global(.AutocompleteOverlay) {
		overflow: auto;
	}
</style>
