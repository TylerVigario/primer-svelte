// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): TooltipRootImpl and
// useTooltipTriggerValidation in packages/react/src/TooltipV2/Tooltip.tsx, in github.com/primer/react.
//
// It leaves out the popover polyfill. Chrome 114, Safari 17 and Firefox 125, of April 2024, have popovers
// of their own.
//
// It departs from Primer in that:
// - the popup is beside its trigger wherever the body is on the page. Primer's is as far off as the
//   body is from the page's start, by a margin of its own or of the first thing in it.
// - it is placed in the part of the page that is seen. Primer's can be past the end of the window,
//   where the page goes on.
// - it stays beside its trigger while it is open, as either changes size or its trigger moves with what
//   it is in. Primer's stays where it opened.
// - one meant for a corner that has room only beside its trigger is said to be there, so that it stays
//   open as the pointer crosses to it. Primer's still says the corner, and closes.
import { getAnchoredPosition, type AnchorAlignment, type AnchorSide } from '@primer/behaviors';
import { untrack } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { on } from 'svelte/events';
import { useOnEscapePress } from '../internal/hooks/useOnEscapePress.svelte.js';
import { lastDrawn } from '../internal/utils/attachRef.js';
import { invariant } from '../internal/utils/invariant.js';
import { warning } from '../internal/utils/warning.js';
import type {
	TooltipCancelableOpenChangeReason,
	TooltipDelay,
	TooltipDirection,
	TooltipOpenChangeHandler,
	TooltipTriggerAttributes,
	TooltipType
} from './types.js';

type OpenChangeSource =
	| { reason: TooltipCancelableOpenChangeReason; event: Event }
	| { reason: 'light-dismiss'; event: Event }
	| { reason: 'disabled'; event?: never };

interface Options {
	/** The id of what labels or describes the trigger. */
	readonly id: string;
	readonly type: TooltipType;
	readonly direction: TooltipDirection;
	readonly delay: TooltipDelay;
	readonly disabled: boolean;
	/** Whether the popup has anything to show. */
	readonly hasContent: boolean;
	readonly onOpenChange?: TooltipOpenChangeHandler;
	open: boolean;
}

const placements: Record<TooltipDirection, { side: AnchorSide; align: AnchorAlignment }> = {
	nw: { side: 'outside-top', align: 'end' },
	n: { side: 'outside-top', align: 'center' },
	ne: { side: 'outside-top', align: 'start' },
	e: { side: 'outside-right', align: 'center' },
	se: { side: 'outside-bottom', align: 'start' },
	s: { side: 'outside-bottom', align: 'center' },
	sw: { side: 'outside-bottom', align: 'end' },
	w: { side: 'outside-left', align: 'center' }
};

/** The direction the popup is in, on a side it may not have been meant for. */
function directionOf(side: AnchorSide, align: AnchorAlignment): TooltipDirection {
	if (side === 'outside-right') return 'e';
	if (side === 'outside-left') return 'w';
	const isMeant = (placed: { side: AnchorSide; align: AnchorAlignment }) =>
		placed.side === side && placed.align === align;
	return (Object.keys(placements) as TooltipDirection[]).find((name) => isMeant(placements[name]))!;
}

// For context on delay times, see https://github.com/github/primer/issues/3313#issuecomment-3336696699
const delays: Record<TooltipDelay, number> = { short: 50, medium: 400, long: 1200 };

// The list is from GitHub's custom-axe-rules https://github.com/github/github/blob/master/app/assets/modules/github/axe-custom-rules.ts#L3
const interactive =
	':is(a[href], button:not([disabled]), summary, select, input:not([type=hidden]), textarea, [role=button])';

function validateTrigger(trigger: HTMLElement, type: TooltipType) {
	invariant(
		trigger.matches(interactive) ||
			trigger.querySelector(`:scope > ${interactive}, :scope > * > ${interactive}`),
		'The `Tooltip` component expects a single element that contains interactive content. Consider using a `<button>` or equivalent interactive element instead.'
	);
	warning(
		type === 'label' &&
			(trigger.hasAttribute('aria-label') || trigger.querySelector(':scope > [aria-label]')),
		'The label type `Tooltip` is going to be used here to label the trigger element. Please remove the aria-label from the trigger element.'
	);
}

/** When a tooltip opens and closes, and where its popup is. */
export function useTooltip(options: Options) {
	let trigger = $state.raw<HTMLElement | null>(null);
	let popup = $state.raw<HTMLElement | null>(null);
	let position = $state.raw<{ top: number; left: number; direction: TooltipDirection }>();

	const isVisible = $derived(options.hasContent && !options.disabled && options.open);
	const isShown = $derived(isVisible && trigger !== null);
	// Derived, so that it is placed again for another direction, and not for any other prop.
	const placement = $derived(placements[options.direction]);

	$effect(() => {
		if (trigger) validateTrigger(trigger, options.type);
	});

	// The wait before a hover opens it.
	let wait: ReturnType<typeof setTimeout> | undefined;
	let touchEnd: ReturnType<typeof setTimeout> | undefined;

	function stopWaiting() {
		clearTimeout(wait);
		wait = undefined;
	}

	$effect(() => () => {
		stopWaiting();
		clearTimeout(touchEnd);
	});

	function requestOpen(open: boolean, source: OpenChangeSource) {
		if (!open) stopWaiting();
		if (open && (options.disabled || !options.hasContent || !popup?.isConnected)) return;
		if (open === options.open) return;
		if (source.reason === 'light-dismiss' || source.reason === 'disabled') {
			options.onOpenChange?.({ open: false, ...source });
		} else {
			let isCanceled = false;
			options.onOpenChange?.({
				open,
				...source,
				cancel() {
					isCanceled = true;
				}
			});
			if (isCanceled) return;
		}
		options.open = open;
	}

	$effect(() => {
		if (options.disabled) untrack(() => requestOpen(false, { reason: 'disabled' }));
	});

	let hadContent = false;
	$effect.pre(() => {
		if (hadContent && !options.hasContent) options.open = false;
		hadContent = options.hasContent;
	});

	// Primer's listens from the start too, which puts it before what listens for Escape later, as a
	// dialog of the app's around it may.
	useOnEscapePress(
		() => true,
		(event) => {
			stopWaiting();
			if (!isVisible || !popup?.matches(':popover-open')) return;
			event.stopImmediatePropagation();
			event.preventDefault();
			requestOpen(false, { reason: 'escape', event });
		}
	);

	// Whether the popup is being opened or closed here, and whether the browser last closed it, as it
	// does for a click outside it and for another popup.
	let isToggling = false;
	let isDismissed = false;

	function toggle(open: boolean, element: HTMLElement) {
		isToggling = true;
		element.togglePopover(open);
		isToggling = false;
	}

	$effect(() => {
		const shown = popup;
		if (!isShown || !shown?.isConnected) return;
		isDismissed = false;
		toggle(true, shown);
		return () => {
			if (!isDismissed && shown.isConnected) toggle(false, shown);
		};
	});

	function place() {
		if (!popup || !trigger) return;
		const { top, right, bottom, left } = trigger.getBoundingClientRect();
		const place = getAnchoredPosition(popup, trigger, {
			...placement,
			displayInViewport: true,
			// It goes out of view with its trigger.
			allowOutOfBounds: bottom < 0 || right < 0 || top > innerHeight || left > innerWidth
		});
		// That is from the body, and the popup, in the top layer, is placed from the start of the page.
		const { body } = document;
		const bodyBox = body.getBoundingClientRect();
		position = {
			top: place.top + bodyBox.top + body.clientTop + scrollY,
			left: place.left + bodyBox.left + body.clientLeft + scrollX,
			direction: directionOf(place.anchorSide, place.anchorAlign)
		};
	}

	$effect(() => {
		if (!isShown || !popup || !trigger) return;
		const anchor = trigger;
		place();
		const sizes = new ResizeObserver(place);
		sizes.observe(popup, { box: 'border-box' });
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
	});

	const setTrigger = lastDrawn<HTMLElement>((element) => (trigger = element));
	const setPopup = lastDrawn<HTMLElement>((element) => (popup = element));

	function attachTrigger(element: HTMLElement) {
		const unsetTrigger = setTrigger(element);
		const stopListening = [
			on(element, 'focusin', (event) => {
				if ((event.target as Element).matches(':focus-visible'))
					requestOpen(true, { reason: 'trigger-focus', event });
			}),
			on(element, 'focusout', (event) => requestOpen(false, { reason: 'trigger-focus', event })),
			on(
				element,
				'mouseover',
				(event) => {
					if (options.open || wait !== undefined) return;
					wait = setTimeout(() => {
						wait = undefined;
						requestOpen(true, { reason: 'trigger-hover', event });
					}, delays[options.delay]);
				},
				{ capture: true }
			),
			on(element, 'mouseleave', (event) => {
				if (!popup?.contains(event.relatedTarget as Node | null))
					requestOpen(false, { reason: 'trigger-hover', event });
			}),
			// Hides it on a tap, which would open it, and leaves it for a tap and hold.
			on(element, 'touchend', (event) => {
				clearTimeout(touchEnd);
				touchEnd = setTimeout(() => requestOpen(false, { reason: 'touch-end', event }), 10);
			})
		];
		return () => {
			for (const stop of stopListening) stop();
			unsetTrigger();
		};
	}

	function attachPopup(element: HTMLElement) {
		const unsetPopup = setPopup(element);
		const stopListening = [
			on(element, 'mouseenter', (event) => requestOpen(true, { reason: 'popup-hover', event })),
			on(element, 'mouseleave', (event) => {
				if (!trigger?.contains(event.relatedTarget as Node | null))
					requestOpen(false, { reason: 'popup-hover', event });
			}),
			on(element, 'beforetoggle', (event) => {
				if (isToggling || event.newState !== 'closed') return;
				isDismissed = true;
				requestOpen(false, { reason: 'light-dismiss', event });
			})
		];
		return () => {
			for (const stop of stopListening) stop();
			unsetPopup();
		};
	}

	const attachment = { [createAttachmentKey()]: attachTrigger };
	const triggerAttributes: TooltipTriggerAttributes = $derived({
		...(options.hasContent && {
			[options.type === 'label' ? 'aria-labelledby' : 'aria-describedby']: options.id
		}),
		...attachment
	});

	return {
		/** Whether the popup is seen. */
		get isOpen() {
			return isVisible;
		},
		get type() {
			return options.type;
		},
		/** Where the popup is from its trigger while it is open: where there is room for it. */
		get direction() {
			return position?.direction ?? options.direction;
		},
		/** The custom properties the popup's stylesheet places it by, once it has been open. */
		get style() {
			return position && `--tooltip-top:${position.top}px;--tooltip-left:${position.left}px`;
		},
		/** What the element the tooltip is for has. */
		get triggerAttributes() {
			return triggerAttributes;
		},
		attachPopup
	};
}
