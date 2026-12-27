import type { Snippet } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { ClassValue, HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
import type { KeybindingHintProps } from '../KeybindingHint/types.js';

export type TooltipDirection = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export type TooltipCancelableOpenChangeReason =
	'trigger-hover' | 'trigger-focus' | 'popup-hover' | 'escape' | 'touch-end';

export type TooltipNonCancelableOpenChangeReason = 'light-dismiss' | 'disabled';

export type TooltipOpenChangeReason =
	TooltipCancelableOpenChangeReason | TooltipNonCancelableOpenChangeReason;

export type TooltipOpenChange =
	| {
			open: boolean;
			reason: TooltipCancelableOpenChangeReason;
			event: Event;
			cancel(): void;
	  }
	| {
			open: false;
			reason: 'light-dismiss';
			event: Event;
			cancel?: never;
	  }
	| {
			open: false;
			reason: 'disabled';
			event?: never;
			cancel?: never;
	  };

export type TooltipOpenChangeHandler = (change: TooltipOpenChange) => void;

/** What the popup is to the trigger: its name, or a description beside its name. */
export type TooltipType = 'label' | 'description';

export type TooltipDelay = 'short' | 'medium' | 'long';

/** One shortcut, or several of which any will do. */
export type TooltipKeybindingHint = KeybindingHintProps['keys'] | KeybindingHintProps['keys'][];

/**
 * What a Tooltip hands its `children`, to spread on the element it is for: the id of its text, and an
 * attachment that listens for the pointer and the focus.
 */
export type TooltipTriggerAttributes = {
	'aria-describedby'?: string;
	'aria-labelledby'?: string;
	[attachment: symbol]: Attachment<HTMLElement>;
};

export type TooltipProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'id'> & {
	/**
	 * Preferred placement relative to the trigger.
	 *
	 * @default 's'
	 */
	direction?: TooltipDirection;
	/**
	 * Use `<Tooltip text="…">` for plain text around one interactive element. The ref is that element;
	 * other attributes go to the `span` popup. Without text or a shortcut, the tooltip does not open
	 * or label or describe its trigger. Use parts for custom content or open-state control.
	 */
	text: string;
	/**
	 * Whether the tooltip labels the trigger or provides a supplementary description.
	 *
	 * @default 'description'
	 */
	type?: TooltipType;
	/** Keyboard shortcut to display alongside the text. An array shows alternatives joined with "or". */
	keybindingHint?: TooltipKeybindingHint;
	/**
	 * Hover delay: 50 ms for `short`, 400 ms for `medium`, or 1200 ms for `long`.
	 *
	 * @default 'short'
	 */
	delay?: TooltipDelay;
	/**
	 * Private API for use internally only. Prevents the tooltip from opening if `true`.
	 *
	 * Accessibility note: This prop should be used with caution. Only use when needing to
	 * programmatically close the tooltip in response to a specific user action, such as
	 * opening a menu, or content where the tooltip could overlap with interactive content.
	 *
	 * @default false
	 */
	_privateDisableTooltip?: boolean;
	/** The popup's id, which the trigger refers to. One is generated unless it is given. */
	id?: string;
	/**
	 * Draws the trigger: one interactive element, with what it is given spread on it. A description of
	 * its own goes after the spread, beside the tooltip's:
	 * `<button {...trigger} aria-describedby="note {trigger['aria-describedby']}">`.
	 */
	children: Snippet<[TooltipTriggerAttributes]>;
	/** The trigger, bound with `bind:ref`. */
	ref?: HTMLElement | null;
};

export type TooltipRootProps = {
	/**
	 * Provides state and context for one `Tooltip.Trigger` and one `Tooltip.Popup`. Draws no element.
	 * Parts may be nested inside other components.
	 */
	children?: Snippet;
	/**
	 * Sets the id used to associate the parts once they are on the page. Defaults to a generated id
	 * unless `Tooltip.Popup` is given one.
	 */
	id?: string;
	/**
	 * Whether the popup is open, which can be bound with `bind:open`. The popup stays hidden while
	 * disabled or empty.
	 */
	open?: boolean;
	/**
	 * Whether it starts open, where `open` isn't given.
	 *
	 * @default false
	 */
	defaultOpen?: boolean;
	/**
	 * Called with `{open, reason, event, cancel}` before it opens or closes (`trigger-hover`,
	 * `trigger-focus`, `popup-hover`, `escape`, `touch-end`), which `cancel()` prevents, and with
	 * `{open: false, reason, event?}` when the browser's `light-dismiss` or `disabled` closes it.
	 */
	onOpenChange?: TooltipOpenChangeHandler;
	/**
	 * Delay before opening on hover: 50 ms for `short`, 400 ms for `medium`, or 1200 ms for `long`.
	 *
	 * @default 'short'
	 */
	delay?: TooltipDelay;
	/**
	 * Uses the popup as the trigger's accessible label or supplementary description.
	 *
	 * @default 'description'
	 */
	type?: TooltipType;
	/**
	 * Hides the popup and prevents opening without disabling the trigger or removing its accessible
	 * label or description.
	 *
	 * @default false
	 */
	disabled?: boolean;
};

export type TooltipTriggerState = { readonly open: boolean };

/** What a Tooltip.Trigger hands its `render`, to spread on the element drawn. */
export type TooltipTriggerRenderProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
	/** What the Tooltip.Trigger was given to show, to be drawn inside the element. */
	children?: Snippet;
	class: ClassValue;
	'data-component'?: string;
	'data-open'?: '';
};

/** The element of a name. */
type ElementOf<As> = As extends keyof HTMLElementTagNameMap
	? HTMLElementTagNameMap[As]
	: HTMLElement;

type TooltipTriggerOwnProps<As extends keyof SvelteHTMLElements> = {
	/**
	 * Content for the trigger, a `button` with `type="button"` by default. Attributes go to that
	 * element, along with focus and hover behavior. A nonempty popup supplies `aria-describedby` or
	 * `aria-labelledby`; the trigger has `data-open` while open.
	 */
	children?: Snippet;
} & (
	| {
			/**
			 * The element drawn: a button unless another is named.
			 *
			 * @default 'button'
			 */
			as?: As;
			render?: never;
			/** The element drawn, bound with `bind:ref`. */
			ref?: ElementOf<As> | null;
	  }
	| {
			as?: never;
			/**
			 * Draws another component as the trigger, in place of `as`. It is given the attributes to
			 * spread on it, with what it shows as its `children`, and whether the popup is open.
			 */
			render: Snippet<[TooltipTriggerRenderProps, TooltipTriggerState]>;
			/** The element drawn, bound with `bind:ref`. */
			ref?: HTMLElement | null;
	  }
);

export type TooltipTriggerProps<As extends keyof SvelteHTMLElements = 'button'> = Omit<
	SvelteHTMLElements[As],
	'children' | 'as' | 'render' | 'ref'
> &
	TooltipTriggerOwnProps<As>;

type TooltipPopupOwnProps<As extends keyof HTMLElementTagNameMap> = {
	/**
	 * Non-interactive tooltip content. Drawn in a `span` with `aria-hidden`, and `role="tooltip"` for
	 * descriptions. Empty or whitespace-only content without a shortcut neither opens nor labels or
	 * describes the trigger.
	 */
	children?: Snippet;
	/**
	 * The element drawn: a span unless another is named.
	 *
	 * @default 'span'
	 */
	as?: As;
	/**
	 * Overrides the generated id when `Tooltip.Root` has none of its own. With a shortcut, the id may
	 * be on an inner element.
	 */
	id?: string;
	/**
	 * Preferred placement relative to the trigger. `data-direction` reflects the resolved placement;
	 * `data-open` is present while open.
	 *
	 * @default 's'
	 */
	direction?: TooltipDirection;
	/**
	 * Shows a keyboard shortcut alongside the popup content. Multiple shortcuts are combined with "or".
	 */
	keybindingHint?: TooltipKeybindingHint;
	/** The element drawn, bound with `bind:ref`. */
	ref?: HTMLElementTagNameMap[As] | null;
};

export type TooltipPopupProps<
	As extends keyof HTMLElementTagNameMap = keyof HTMLElementTagNameMap
> = TooltipPopupOwnProps<As> & Omit<HTMLAttributes<HTMLElement>, keyof TooltipPopupOwnProps<As>>;
