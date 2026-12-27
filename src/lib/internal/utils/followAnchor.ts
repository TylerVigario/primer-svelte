import { on } from 'svelte/events';

/**
 * Calls `place` whenever something beside `anchor` may need another place: as either changes size, the
 * window does, or `anchor` moves with what it is in. Returns what stops it.
 */
export function followAnchor(anchor: Element, floating: Element, place: () => void): () => void {
	const sizes = new ResizeObserver(place);
	sizes.observe(floating, { box: 'border-box' });
	// And all it is in, which grows as something above it does.
	for (let element: Element | null = anchor; element; element = element.parentElement)
		sizes.observe(element, { box: 'border-box' });

	const stopListening = [
		on(window, 'resize', place),
		on(
			document,
			'scroll',
			(event) => {
				if ((event.target as Node).contains(anchor)) place();
			},
			{ capture: true }
		)
	];

	return () => {
		sizes.disconnect();
		for (const stop of stopListening) stop();
	};
}
