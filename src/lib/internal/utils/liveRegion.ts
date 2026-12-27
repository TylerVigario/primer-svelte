// Primer's live region, https://github.com/primer/live-region-element: an element of the page's that
// screen readers read out when its words change.
//
// It departs from Primer's in that it makes the element itself, where a page has none:
// - with no style element in it, which a Content Security Policy that refuses inline styles refuses.
//   Primer's then shows on the page all it says (primer/live-region-element issue 560).
// - and everything said while it is new waits for it, so that it is said in order. In Primer's only
//   the first does, and so is said last (565).
import { announceFromElement as say } from '@primer/live-region-element';

export type AnnounceOptions = {
	/** Whether it is said at once, or after what is being said. */
	politeness: 'assertive' | 'polite';
	/** How long it waits to be said, in milliseconds. Only for `polite`. */
	delayMs?: number;
};

// Primer's own styles for it.
const styles = `:host {
	border: 0;
	clip: rect(0 0 0 0);
	clip-path: inset(50%);
	height: 1px;
	margin: -1px;
	overflow: hidden;
	padding: 0;
	position: absolute;
	white-space: nowrap;
	width: 1px;
}`;

// How long Primer's gives screen readers to notice a new one.
const settleMs = 150;

let settling: Promise<void> | undefined;

/** Has screen readers say an element's words, unless it is canceled first. */
export function announceFromElement(
	element: HTMLElement,
	options: AnnounceOptions
): { cancel: () => void } {
	addLiveRegion(element);
	if (!settling) {
		const { politeness, delayMs } = options;
		// From the element, as a page's own region can't be heard while a modal dialog is open.
		return politeness === 'assertive'
			? say(element, { politeness, from: element })
			: say(element, { politeness, delayMs, from: element });
	}

	let canceled = false;
	let announcement: { cancel: () => void } | undefined;
	void settling.then(() => {
		if (!canceled) announcement = announceFromElement(element, options);
	});
	return {
		cancel() {
			canceled = true;
			announcement?.cancel();
		}
	};
}

// Adds one where Primer's would, if Primer's would find none.
function addLiveRegion(from: HTMLElement) {
	const container = from.closest('dialog[open]') ?? document.body;
	const regions = [...container.querySelectorAll('live-region')];
	if (regions.some((region) => !region.closest('dialog:not([open])'))) return;

	// Made in another document, where it isn't Primer's element yet. Primer's makes no shadow root,
	// with a style element in it, for one that has a shadow root when it becomes Primer's.
	const region = document.implementation.createHTMLDocument('').createElement('live-region');
	const root = region.attachShadow({ mode: 'open' });
	for (const politeness of ['polite', 'assertive']) {
		const words = document.createElement('div');
		words.id = politeness;
		words.setAttribute('aria-live', politeness);
		words.setAttribute('aria-atomic', 'true');
		root.append(words);
	}
	container.append(region);

	// Only now, as moving to another document takes a stylesheet away.
	const sheet = new CSSStyleSheet();
	sheet.replaceSync(styles);
	root.adoptedStyleSheets = [sheet];

	const settled = new Promise<void>((resolve) => setTimeout(resolve, settleMs)).then(() => {
		if (settling === settled) settling = undefined;
	});
	settling = settled;
}
