// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/hooks/useOverflow.ts, in github.com/primer/react.
//
// It departs from Primer in that it also measures when the element's children change size, or some
// are added or removed. Primer's measures only when the element itself changes size, so content
// that loads into one of a set height, such as a sticky sidebar, goes unnoticed.

/** Whether an element's content is larger than the element, in `current`. */
export function useOverflow(element: () => HTMLElement | null | undefined) {
	let hasOverflow = $state(false);

	$effect(() => {
		const target = element();
		if (!target) return;

		const measure = () => {
			hasOverflow =
				target.scrollHeight > target.clientHeight || target.scrollWidth > target.clientWidth;
		};

		// Measures what it is given to observe at once, too.
		const sizes = new ResizeObserver(measure);
		sizes.observe(target);
		for (const child of target.children) sizes.observe(child);

		const children = new MutationObserver((changes) => {
			for (const node of changes.flatMap(({ addedNodes }) => [...addedNodes]))
				if (node instanceof Element) sizes.observe(node);
			measure();
		});
		children.observe(target, { childList: true });

		return () => {
			sizes.disconnect();
			children.disconnect();
		};
	});

	return {
		get current() {
			return hasOverflow;
		}
	};
}
