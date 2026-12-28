// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/hooks/useFocusTrap.ts, in github.com/primer/react.
import { focusTrap } from '@primer/behaviors';
import { untrack } from 'svelte';
import { useOnOutsideClick } from './useOnOutsideClick.svelte.js';

export interface FocusTrapSettings {
	/**
	 * The element to focus when the focus trap starts. If not provided, the first focusable element is
	 * focused.
	 */
	initialFocusRef?: HTMLElement | null;
	/** Set to true to leave the focus free to go anywhere. */
	disabled?: boolean;
	/**
	 * If true, when the focus trap ends, focus goes back to the element that had it before the trap
	 * started.
	 *
	 * @default false
	 */
	restoreFocusOnCleanUp?: boolean;
	/** The element to focus when the focus trap ends, whatever `restoreFocusOnCleanUp` is. */
	returnFocusRef?: HTMLElement | null;
	/**
	 * If true, a click outside of the trap ends it, and the focus stays where the click takes it.
	 *
	 * @default false
	 */
	allowOutsideClick?: boolean;
}

/** Keeps the focus in `container` for as long as there is one. */
export function useFocusTrap(
	container: () => HTMLElement | null | undefined,
	settings: () => FocusTrapSettings | undefined
) {
	// Apart from the props, any of which would start it again as another one changes.
	const trapped = $derived(settings()?.disabled ? undefined : container());

	let end: (() => void) | undefined;
	let isFree = $state(false);

	$effect(() => {
		if (!trapped) return;
		const element = trapped;
		return untrack(() => {
			const before = document.activeElement;
			const controller = focusTrap(element, settings()?.initialFocusRef ?? undefined);
			isFree = false;
			end = () => {
				isFree = true;
				controller?.abort();
			};
			return () => {
				controller?.abort();
				if (isFree) return;
				const { returnFocusRef, restoreFocusOnCleanUp } = settings() ?? {};
				if (returnFocusRef) returnFocusRef.focus();
				else if (restoreFocusOnCleanUp && before instanceof HTMLElement) before.focus();
			};
		});
	});

	useOnOutsideClick({
		active: () => Boolean(trapped && settings()?.allowOutsideClick),
		container: () => trapped,
		ignored: () => [],
		onClickOutside: () => end?.()
	});

	return {
		/** Whether a click outside has ended it. */
		get isFree() {
			return isFree;
		}
	};
}
