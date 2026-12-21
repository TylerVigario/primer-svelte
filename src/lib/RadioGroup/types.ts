import type { ChangeEventHandler } from 'svelte/elements';
import type { CheckboxOrRadioGroupProps } from '../internal/components/CheckboxOrRadioGroup/types.js';

export type RadioGroupProps = {
	/**
	 * An onChange handler that gets called when the selection changes
	 */
	onchange?: (
		selected: string | null,
		e?: Parameters<ChangeEventHandler<HTMLInputElement>>[0]
	) => void;
	/**
	 * The name used to identify this group of radios
	 */
	name: string;
} & CheckboxOrRadioGroupProps;
