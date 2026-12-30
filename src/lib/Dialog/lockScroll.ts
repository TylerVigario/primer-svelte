// What the Dialog in packages/react/src/Dialog/Dialog.tsx does to the page behind it, ported from
// @primer/react 38.50.0 (MIT, see LICENSE-PRIMER), in github.com/primer/react.
//
// It departs from Primer in that:
// - the page stays where it is as a second Dialog opens. Primer's measures the scrollbar again, which is
//   gone by then, and the page gets wider behind them (primer/react issue 9521).
// - it makes up for the scrollbar around the body and not in it, so that a body with a margin, a padding or
//   a greatest width stays where it is too (issue 9522).
// - the page doesn't scroll where the html element says how it does, such as with `overflow-y: scroll`
//   (issue 9523).
// - the body that is let go is the one that was held, as in Primer's after 38.50.0 (its pull request 9167).

const holds = new WeakMap<HTMLElement, number>();

/** Keeps the page from scrolling, and from moving as its scrollbar goes. Returns what undoes it. */
export function lockScroll({ documentElement: root, body, defaultView }: Document): () => void {
	const held = holds.get(root) ?? 0;
	holds.set(root, held + 1);

	if (!held) {
		const scrollbar = (defaultView?.innerWidth ?? 0) - root.clientWidth;
		const { overflowY, paddingRight } = getComputedStyle(root);
		root.style.setProperty(
			'--prc-dialog-scrollgutter',
			`${scrollbar + parseFloat(paddingRight)}px`
		);
		// The window scrolls as the html element says, or else as the body does.
		const scroller = overflowY === 'visible' ? body : root;
		root.toggleAttribute('data-dialog-scroll-gutter', true);
		scroller.toggleAttribute('data-dialog-scroll-disabled', true);
	}

	return () => {
		const left = holds.get(root)! - 1;
		holds.set(root, left);
		if (left) return;
		root.style.removeProperty('--prc-dialog-scrollgutter');
		if (!root.getAttribute('style')) root.removeAttribute('style');
		root.removeAttribute('data-dialog-scroll-gutter');
		for (const element of [root, body]) element.removeAttribute('data-dialog-scroll-disabled');
	};
}
