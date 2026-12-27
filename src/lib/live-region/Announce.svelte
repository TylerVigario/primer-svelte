<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/live-region/Announce.tsx and packages/react/src/internal/hooks/useAnnounce.ts,
	in github.com/primer/react.

	It leaves out a component as `as`, as Svelte draws an element by its name, and the fallback for
	browsers without checkVisibility().

	It departs from Primer in that:
	- the same words are said again when they come back after there were none. Primer's says a second
	  "Saved" only if other words came between (primer/react issue 9336).
	- what waits to be said isn't, once its words are gone or it is hidden (9337).
	- it is said in the open dialog it is in. Primer's says it in the page, which a modal dialog keeps
	  from being heard (9338).
	- it is said on being shown after it was `hidden` (9339).
	- the words there at first aren't said, without `announceOnShow`, as something else about them
	  changes, and changes are still said once `as` changes.
	- it makes the page's live region itself. See internal/utils/liveRegion.ts.
-->
<!--
	@component
	Has screen readers say what it holds, when it is shown and each time its words change.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'div'">
	import { untrack } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { announceFromElement } from '../internal/utils/liveRegion.js';
	import type { AnnounceProps } from './types.js';

	let {
		as,
		announceOnShow = true,
		hidden = false,
		delayMs,
		politeness = 'polite',
		children,
		...rest
	}: AnnounceProps<As> = $props();

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag = $derived((as ?? 'div') as keyof HTMLElementTagNameMap);
	// Apart from the props, any of which would run the effect below again as another one changes.
	const isHidden = $derived(hidden);

	let element: HTMLElement | undefined;
	let said: string | undefined;
	let waiting: { cancel: () => void } | undefined;

	const words = (drawn: HTMLElement) =>
		(drawn.getAttribute('aria-label') ?? drawn.textContent).trim();

	function cancel() {
		waiting?.cancel();
		said = undefined;
	}

	function announce(drawn: HTMLElement) {
		const now = words(drawn);
		if (now === said) return;

		cancel();
		// Whether it can be seen is asked last, as the browser has to lay the page out to tell.
		if (!now || hidden || !drawn.checkVisibility({ visibilityProperty: true })) return;

		waiting = announceFromElement(drawn, { politeness, delayMs });
		said = now;
	}

	function watch(drawn: HTMLElement) {
		untrack(() => {
			if (element) announce(drawn);
			else if (!announceOnShow) said = words(drawn);
		});
		element = drawn;

		const changes = new MutationObserver(() => announce(drawn));
		changes.observe(drawn, { subtree: true, childList: true, characterData: true });
		return () => changes.disconnect();
	}

	$effect(() => {
		if (isHidden) return;
		if (untrack(() => announceOnShow)) untrack(() => announce(element!));
		return cancel;
	});
</script>

<svelte:element this={tag} {...rest} {@attach watch}>{@render children?.()}</svelte:element>
