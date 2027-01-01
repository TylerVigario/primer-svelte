import type { HTMLAttributes, MouseEventHandler } from 'svelte/elements';

type OwnProps = {
	/** The id of the element that names the switch */
	'aria-labelledby': string;
	/** The id of the element that describes the switch */
	'aria-describedby'?: string;
	/** Whether the switch is turned on, bound with `bind:checked`. */
	checked?: boolean;
	/** Whether the switch is turned on at first, for one that keeps that itself. */
	defaultChecked?: boolean;
	/** Applies `aria-disabled` to the switch. It can't be turned on or off. The keyboard still reaches it. */
	disabled?: boolean;
	/** Whether the switch's value is being calculated. It can't be turned on or off until that is done. */
	loading?: boolean;
	/** Called as the switch is turned on or off, with whether it is on. */
	onchange?: (checked: boolean) => void;
	/** Called as the switch is clicked, or the words beside it, unless it is disabled or loading. */
	onclick?: MouseEventHandler<HTMLButtonElement>;
	/**
	 * Size of the switch
	 *
	 * @default 'medium'
	 */
	size?: 'small' | 'medium';
	/**
	 * Whether the "on" and "off" labels should appear before or after the switch.
	 *
	 * **This should only be changed when the switch's alignment needs to be adjusted.** For example: It needs
	 * to be left-aligned because the label appears above it and the caption appears below it.
	 *
	 * @default 'start'
	 */
	statusLabelPosition?: 'start' | 'end';
	/**
	 * How long the switch is loading, in milliseconds, before the `loadingLabel` is announced to screen readers.
	 *
	 * @default 2000
	 */
	loadingLabelDelay?: number;
	/**
	 * The text to describe what is loading. It should be descriptive and not verbose. It is only for assistive
	 * technology, such as screen readers.
	 *
	 * @default 'Loading'
	 */
	loadingLabel?: string;
	/**
	 * Whether the button is of type `button`, `submit`, or `reset`, which determines what it does in a form.
	 *
	 * @default 'button'
	 */
	buttonType?: 'button' | 'submit' | 'reset';
	/**
	 * The text beside the switch while it is on. Only change it if there is a more specific one for the
	 * context, such as "Show" for a setting called "Images".
	 *
	 * @default 'On'
	 */
	buttonLabelOn?: string;
	/**
	 * The text beside the switch while it is off. Only change it if there is a more specific one for the
	 * context, such as "Hide" for a setting called "Images".
	 *
	 * @default 'Off'
	 */
	buttonLabelOff?: string;
	/** The switch's button, bound with `bind:ref`. */
	ref?: HTMLButtonElement | null;
};

/** A ToggleSwitch's props, with the attributes of the div it draws around the switch and its text. */
export type ToggleSwitchProps = OwnProps & Omit<HTMLAttributes<HTMLDivElement>, keyof OwnProps>;
