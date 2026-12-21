import CheckboxOrRadioGroupCaption from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupCaption.svelte';
import CheckboxOrRadioGroupLabel from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupLabel.svelte';
import CheckboxOrRadioGroupValidation from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupValidation.svelte';
import RadioGroupImpl from './RadioGroup.svelte';

/**
 * Primer's RadioGroup, with its parts as `RadioGroup.Caption`, `RadioGroup.Label` and
 * `RadioGroup.Validation`, as Primer exports it.
 */
export const RadioGroup: typeof RadioGroupImpl & {
	Caption: typeof CheckboxOrRadioGroupCaption;
	Label: typeof CheckboxOrRadioGroupLabel;
	Validation: typeof CheckboxOrRadioGroupValidation;
} = Object.assign(RadioGroupImpl, {
	Caption: CheckboxOrRadioGroupCaption,
	Label: CheckboxOrRadioGroupLabel,
	Validation: CheckboxOrRadioGroupValidation
});
