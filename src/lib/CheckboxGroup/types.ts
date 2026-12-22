import type { ChangeEventHandler } from 'svelte/elements';
import type { CheckboxOrRadioGroupProps } from '../internal/components/CheckboxOrRadioGroup/types.js';

export type CheckboxGroupProps = {
	/**
	 * An onChange handler that gets called when any of the checkboxes change
	 */
	onchange?: (selected: string[], e?: Parameters<ChangeEventHandler<HTMLInputElement>>[0]) => void;
} & CheckboxOrRadioGroupProps;
