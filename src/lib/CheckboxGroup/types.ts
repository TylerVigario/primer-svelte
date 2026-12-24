import type { ChangeEventHandler } from 'svelte/elements';
import type { CheckboxOrRadioGroupProps } from '../internal/components/CheckboxOrRadioGroup/types.js';

export type CheckboxGroupProps = {
	/**
	 * An onChange handler that gets called when any of the checkboxes change
	 */
	onchange?: (selected: string[], e?: Parameters<ChangeEventHandler<HTMLInputElement>>[0]) => void;
	/**
	 * The values of the checkboxes checked, which can be bound with `bind:value`. While it is given,
	 * the group checks the checkboxes whose values are in it and unchecks the rest. Left out, each
	 * checkbox keeps its own `checked`.
	 */
	value?: string[];
} & CheckboxOrRadioGroupProps;
