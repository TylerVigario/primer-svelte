import FormControlImpl from './FormControl.svelte';
import FormControlCaption from './FormControlCaption.svelte';
import FormControlLabel from './FormControlLabel.svelte';
import FormControlLeadingVisual from './FormControlLeadingVisual.svelte';
import FormControlValidation from './FormControlValidation.svelte';

export { useFormControlForwardedProps } from './FormControlContext.js';

/**
 * Primer's FormControl, with its parts as `FormControl.Caption`, `FormControl.Label`,
 * `FormControl.LeadingVisual` and `FormControl.Validation`, as Primer exports it. It leaves out
 * Primer's `__SLOT__` marker.
 */
export const FormControl: typeof FormControlImpl & {
	Caption: typeof FormControlCaption;
	Label: typeof FormControlLabel;
	LeadingVisual: typeof FormControlLeadingVisual;
	Validation: typeof FormControlValidation;
} = Object.assign(FormControlImpl, {
	Caption: FormControlCaption,
	Label: FormControlLabel,
	LeadingVisual: FormControlLeadingVisual,
	Validation: FormControlValidation
});
