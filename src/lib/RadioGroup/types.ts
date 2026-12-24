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
	/**
	 * The value of the radio chosen, or null for none, which can be bound with `bind:value`. While
	 * it is given, the group checks the radio of this value and unchecks the rest. Left out, each
	 * radio keeps its own `checked`.
	 */
	value?: string | null;
} & CheckboxOrRadioGroupProps;
