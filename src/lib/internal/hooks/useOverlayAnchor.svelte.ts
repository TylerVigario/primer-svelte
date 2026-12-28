// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): the anchor's props and handlers in
// packages/react/src/AnchoredOverlay/AnchoredOverlay.tsx, in github.com/primer/react, for the button of an
// AnchoredOverlay and that of an ActionMenu, which draw it in different places.
//
// It departs from Primer in that an anchor that is `aria-disabled`, as a loading Button is, doesn't open
// anything. In Primer a key does, and a click if it isn't a Button that loads (primer/react issue 8971).
import type { AnchorAttributes } from '../../AnchoredOverlay/types.js';
import { attachRef } from '../utils/attachRef.js';

export interface UseOverlayAnchorSettings {
	readonly id: string;
	readonly isOpen: boolean;
	/** The keys that open it. */
	readonly keys?: readonly string[];
	/** Whether the anchor does nothing. By default, one that is `aria-disabled` doesn't. */
	readonly isOff?: (anchor: HTMLElement) => boolean;
	readonly onOpen: (gesture: 'anchor-click' | 'anchor-key-press', event?: KeyboardEvent) => void;
	readonly onClose: (gesture: 'anchor-click') => void;
	/** Told of the anchor drawn, and of null once it is gone. */
	readonly onDraw: (anchor: HTMLElement | null) => void;
}

const isDisabled = (anchor: HTMLElement) => anchor.getAttribute('aria-disabled') === 'true';

/** What the button that opens an overlay needs, to spread on it. */
export function useOverlayAnchor(settings: UseOverlayAnchorSettings) {
	let anchor: HTMLElement | null = null;
	const attached = attachRef<HTMLElement>((drawn) => {
		anchor = drawn;
		settings.onDraw(drawn);
	});
	const isOff = () => Boolean(anchor && (settings.isOff ?? isDisabled)(anchor));

	function onclick(event: MouseEvent) {
		if (event.defaultPrevented || event.button !== 0) return;
		if (settings.isOpen) settings.onClose('anchor-click');
		else if (!isOff()) settings.onOpen('anchor-click');
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.defaultPrevented || settings.isOpen || isOff()) return;
		if (!(settings.keys ?? ['ArrowDown', 'ArrowUp', ' ', 'Enter']).includes(event.key)) return;
		settings.onOpen('anchor-key-press', event);
		event.preventDefault();
	}

	const attributes: AnchorAttributes = $derived({
		id: settings.id,
		'aria-haspopup': 'true',
		'aria-expanded': settings.isOpen,
		tabindex: 0,
		onclick,
		onkeydown,
		...attached
	});

	return {
		get attributes() {
			return attributes;
		}
	};
}
