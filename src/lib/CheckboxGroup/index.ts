import CheckboxOrRadioGroupCaption from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupCaption.svelte';
import CheckboxOrRadioGroupLabel from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupLabel.svelte';
import CheckboxOrRadioGroupValidation from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupValidation.svelte';
import CheckboxGroupImpl from './CheckboxGroup.svelte';

/**
 * Primer's CheckboxGroup, with its parts as `CheckboxGroup.Caption`, `CheckboxGroup.Label` and
 * `CheckboxGroup.Validation`, as Primer exports it.
 */
export const CheckboxGroup: typeof CheckboxGroupImpl & {
	Caption: typeof CheckboxOrRadioGroupCaption;
	Label: typeof CheckboxOrRadioGroupLabel;
	Validation: typeof CheckboxOrRadioGroupValidation;
} = Object.assign(CheckboxGroupImpl, {
	Caption: CheckboxOrRadioGroupCaption,
	Label: CheckboxOrRadioGroupLabel,
	Validation: CheckboxOrRadioGroupValidation
});
