// Test helpers, outside the package: what Primer draws for a FormControl, and how to compare it
// with what the port draws.

import type { CheckboxProps } from '../lib/Checkbox/types.js';
import type {
	FormControlCaptionProps,
	FormControlLabelProps,
	FormControlProps,
	FormControlValidationProps
} from '../lib/FormControl/types.js';
import type { RadioProps } from '../lib/Radio/types.js';
import type { SelectProps } from '../lib/Select/types.js';
import { withoutComments } from './RadioGroupMarkup.js';
import { asPorted as withSelectClasses } from './SelectMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// FormControl that FormControl's specs draw.
export const primerMarkup = {
	vertical:
		'<div data-has-label="" class="prc-FormControl-ControlVerticalLayout-8YotI" data-component="FormControl"><label for="f" id="f-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label">Name</label><span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="f" aria-describedby="" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">One</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span></div>',
	requiredLabel:
		'<div data-has-label="" class="prc-FormControl-ControlVerticalLayout-8YotI" data-component="FormControl"><label for="f" id="f-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label"><span class="prc-components-RequiredText-7UsHS"><span>Name</span><span>*</span></span></label><span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="f" aria-describedby="" required="" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">One</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span></div>',
	everything:
		'<div data-has-label="" class="mine prc-FormControl-ControlVerticalLayout-8YotI" style="color:red" data-component="FormControl"><label data-control-disabled="" for="f" id="f-label" class="lbl prc-components-Label-2mrqP" data-component="FormControl.Label"><span class="prc-components-RequiredText-7UsHS"><span>Name</span><span aria-hidden="true">(required)</span></span></label><span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-disabled="true" data-no-trailing-action="true" data-validation="error" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="f" aria-describedby="f-validationMessage f-caption" required="" disabled="" aria-invalid="true" class="prc-Select-Select-dJWwD prc-Select-Disabled-56BAq" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">One</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span><div style="height:auto;overflow:hidden"><div data-show="" class="prc-components-Animation-e139d"><span class="val prc-components-InputValidation-kbli- prc-Text-Text-9mHv3" data-component="FormControl.Validation" data-validation-status="error"><span aria-hidden="true" class="prc-components-ValidationIcon-sv29w" style="--inputValidation-iconSize:16"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-alert-fill" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M4.855.708c.5-.896 1.79-.896 2.29 0l4.675 8.351a1.312 1.312 0 0 1-1.146 1.954H1.33A1.313 1.313 0 0 1 .183 9.058ZM7 7V3H5v4Zm-1 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"></path></svg></span><span id="f-validationMessage" class="prc-components-ValidationText-JEfut" style="--inputValidation-lineHeight:1.3333333333333333">Bad</span></span></div></div><span class="cap prc-FormControl-Caption-GNJPU prc-Text-Text-9mHv3" data-component="FormControl.Caption" id="f-caption" data-control-disabled="">Hint</span></div>',
	hiddenLabel:
		'<div class="prc-FormControl-ControlVerticalLayout-8YotI" data-component="FormControl"><label data-visually-hidden="" for="f" id="f-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label">Name</label><span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="f" aria-describedby="f-caption" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">One</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span><span class="prc-FormControl-Caption-GNJPU prc-Text-Text-9mHv3" data-component="FormControl.Caption" id="f-caption">Hint</span></div>',
	ownIds:
		'<div data-has-label="" class="prc-FormControl-ControlVerticalLayout-8YotI" data-component="FormControl"><label for="other" id="lab" class="prc-components-Label-2mrqP" data-component="FormControl.Label">Name</label><span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-validation="success" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="f" aria-describedby="f-validationMessage f-caption" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">One</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span><div style="height:auto;overflow:hidden"><div data-show="" class="prc-components-Animation-e139d"><span class="prc-components-InputValidation-kbli- prc-Text-Text-9mHv3" data-component="FormControl.Validation" data-validation-status="success"><span aria-hidden="true" class="prc-components-ValidationIcon-sv29w" style="--inputValidation-iconSize:16"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-check-circle-fill" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M6 0a6 6 0 1 1 0 12A6 6 0 0 1 6 0Zm-.705 8.737L9.63 4.403 8.392 3.166 5.295 6.263l-1.7-1.702L2.356 5.8l2.938 2.938Z"></path></svg></span><span id="val" class="prc-components-ValidationText-JEfut" style="--inputValidation-lineHeight:1.3333333333333333">Fine</span></span></div></div><span class="prc-FormControl-Caption-GNJPU prc-Text-Text-9mHv3" data-component="FormControl.Caption" id="cap">Hint</span></div>',
	spanLabel:
		'<div data-has-label="" class="prc-FormControl-ControlVerticalLayout-8YotI" data-component="FormControl"><span id="f-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label">Name</span><span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="f" aria-describedby="" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">One</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span></div>',
	custom:
		'<div data-has-label="" class="prc-FormControl-ControlVerticalLayout-8YotI" data-component="FormControl"><label for="f" id="f-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label">Name</label><input type="text"/><span class="prc-FormControl-Caption-GNJPU prc-Text-Text-9mHv3" data-component="FormControl.Caption" id="f-caption">Hint</span></div>',
	checkbox:
		'<div class="prc-FormControl-ControlHorizontalLayout-0XQ-8" data-component="FormControl"><div class="prc-FormControl-ControlChoiceInputs--r3lG"><input type="checkbox" aria-required="false" aria-invalid="false" id="c" data-component="Checkbox" class="prc-Checkbox-Input-lWIkv prc-Checkbox-Checkbox-jjOgT"/></div><div class="prc-FormControl-LabelContainer-M-FSK"><label for="c" id="c-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label">Check</label></div></div>',
	checkboxEverything:
		'<div data-has-leading-visual="" class="mine prc-FormControl-ControlHorizontalLayout-0XQ-8" data-component="FormControl"><div class="prc-FormControl-ControlChoiceInputs--r3lG"><input type="checkbox" disabled="" required="" aria-required="true" aria-invalid="false" id="c" aria-describedby="c-caption" data-component="Checkbox" class="prc-Checkbox-Input-lWIkv prc-Checkbox-Checkbox-jjOgT" name="yes" value="yes"/></div><div class="prc-FormControl-LeadingVisual-IcFhb" data-disabled="" data-has-caption=""><div class="prc-FormControl-LeadingVisual-AAfW7" data-control-disabled="" data-has-caption="" data-component="FormControl.LeadingVisual"><svg data-component="Octicon" focusable="false" aria-label="Icon label" class="octicon octicon-mark-github" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"></path></svg></div></div><div class="prc-FormControl-LabelContainer-M-FSK"><label data-control-disabled="" for="c" id="c-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label"><span class="prc-components-RequiredText-7UsHS"><span>Check</span><span>*</span></span></label><span class="prc-FormControl-Caption-GNJPU prc-Text-Text-9mHv3" data-component="FormControl.Caption" id="c-caption" data-control-disabled="">Hint</span></div></div>',
	leadingVisual:
		'<div data-has-leading-visual="" class="prc-FormControl-ControlHorizontalLayout-0XQ-8" data-component="FormControl"><div class="prc-FormControl-ControlChoiceInputs--r3lG"><input type="checkbox" aria-required="false" aria-invalid="false" id="c" data-component="Checkbox" class="prc-Checkbox-Input-lWIkv prc-Checkbox-Checkbox-jjOgT"/></div><div class="prc-FormControl-LeadingVisual-IcFhb"><div class="prc-FormControl-LeadingVisual-AAfW7" data-component="FormControl.LeadingVisual"><svg data-component="Octicon" focusable="false" aria-label="Icon label" class="octicon octicon-mark-github" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"></path></svg></div></div><div class="prc-FormControl-LabelContainer-M-FSK"><label for="c" id="c-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label">Check</label></div></div>',
	radio:
		'<div class="prc-FormControl-ControlHorizontalLayout-0XQ-8" data-component="FormControl"><div class="prc-FormControl-ControlChoiceInputs--r3lG"><input type="radio" aria-checked="false" class="prc-Checkbox-Input-lWIkv prc-Radio-Radio-h1gb9" id="r" aria-describedby="r-caption" data-component="Radio" name="n" value="a"/></div><div class="prc-FormControl-LabelContainer-M-FSK"><label for="r" id="r-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label"><span class="prc-components-RequiredText-7UsHS"><span>Pick</span><span>*</span></span></label><span class="prc-FormControl-Caption-GNJPU prc-Text-Text-9mHv3" data-component="FormControl.Caption" id="r-caption">Hint</span></div></div>',
	selectHorizontal:
		'<div class="prc-FormControl-ControlHorizontalLayout-0XQ-8" data-component="FormControl"><div class="prc-FormControl-ControlChoiceInputs--r3lG"><span class="prc-Select-TextInputWrapper-5NYFF prc-components-TextInputWrapper-Hpdqi prc-components-TextInputBaseWrapper-wY-n0" data-no-trailing-action="true" data-component="TextInput" data-no-leading-visual="true" data-no-trailing-visual="true"><select id="f" aria-describedby="f-caption" aria-invalid="false" class="prc-Select-Select-dJWwD" data-hasplaceholder="false" data-component="Select"><option value="one" data-component="Select.Option">One</option></select><svg aria-hidden="true" width="16" height="16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="prc-Select-ArrowIndicator-WjH-8 prc-Select-ArrowIndicator-WjH-8"><path d="m4.074 9.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.043 9H4.251a.25.25 0 0 0-.177.427ZM4.074 7.47 7.47 4.073a.25.25 0 0 1 .354 0L11.22 7.47a.25.25 0 0 1-.177.426H4.251a.25.25 0 0 1-.177-.426Z"></path></svg></span></div><div class="prc-FormControl-LabelContainer-M-FSK"><label for="f" id="f-label" class="prc-components-Label-2mrqP" data-component="FormControl.Label">Name</label><span class="prc-FormControl-Caption-GNJPU prc-Text-Text-9mHv3" data-component="FormControl.Caption" id="f-caption">Hint</span></div></div>'
};

type Texted<T> = Omit<T, 'children'> & { text: string };

// A FormControl as data: its props, each part with its text, and its input, as both Primer and the
// port can draw it. `custom` draws a plain text input; `leadingVisual` draws GitHub's mark in one.
export type FormControlCase = {
	fc?: Omit<FormControlProps, 'children' | 'label' | 'caption' | 'validation' | 'leadingVisual'>;
	label?: Texted<FormControlLabelProps>;
	input?:
		| { type: 'select'; props?: SelectProps }
		| { type: 'checkbox'; props?: CheckboxProps }
		| { type: 'radio'; props: RadioProps };
	custom?: boolean;
	caption?: Texted<FormControlCaptionProps>;
	validation?: Texted<FormControlValidationProps>;
	leadingVisual?: boolean;
};

// Each FormControl as Primer's markup was drawn. Where Primer's FormControl would hand the input the
// validation message's variant, the input has it written, as the port needs.
export const formControls: Record<keyof typeof primerMarkup, FormControlCase> = {
	vertical: { fc: { id: 'f' }, label: { text: 'Name' }, input: { type: 'select' } },
	requiredLabel: {
		fc: { id: 'f', required: true },
		label: { text: 'Name' },
		input: { type: 'select' }
	},
	everything: {
		fc: { id: 'f', class: 'mine', style: 'color:red', disabled: true, required: true },
		label: { text: 'Name', class: 'lbl', requiredText: '(required)', requiredIndicator: false },
		input: { type: 'select', props: { validationStatus: 'error' } },
		caption: { text: 'Hint', class: 'cap' },
		validation: { text: 'Bad', variant: 'error', class: 'val' }
	},
	hiddenLabel: {
		fc: { id: 'f' },
		label: { text: 'Name', visuallyHidden: true },
		input: { type: 'select' },
		caption: { text: 'Hint' }
	},
	ownIds: {
		fc: { id: 'f' },
		label: { text: 'Name', id: 'lab', htmlFor: 'other' },
		input: { type: 'select', props: { validationStatus: 'success' } },
		caption: { text: 'Hint', id: 'cap' },
		validation: { text: 'Fine', variant: 'success', id: 'val' }
	},
	spanLabel: { fc: { id: 'f' }, label: { text: 'Name', as: 'span' }, input: { type: 'select' } },
	custom: { fc: { id: 'f' }, label: { text: 'Name' }, custom: true, caption: { text: 'Hint' } },
	checkbox: {
		fc: { id: 'c', layout: 'horizontal' },
		label: { text: 'Check' },
		input: { type: 'checkbox' }
	},
	checkboxEverything: {
		fc: { id: 'c', layout: 'horizontal', class: 'mine', disabled: true, required: true },
		label: { text: 'Check' },
		input: { type: 'checkbox', props: { value: 'yes' } },
		caption: { text: 'Hint' },
		leadingVisual: true
	},
	leadingVisual: {
		fc: { id: 'c', layout: 'horizontal' },
		label: { text: 'Check' },
		input: { type: 'checkbox' },
		leadingVisual: true
	},
	radio: {
		fc: { id: 'r', layout: 'horizontal', required: true },
		label: { text: 'Pick' },
		input: { type: 'radio', props: { value: 'a', name: 'n' } },
		caption: { text: 'Hint' }
	},
	selectHorizontal: {
		fc: { id: 'f', layout: 'horizontal' },
		label: { text: 'Name' },
		input: { type: 'select' },
		caption: { text: 'Hint' }
	}
};

// Primer's markup with its CSS modules' hashed class names as this port names them, each icon cut
// to <svg>, and with what the port departs from: it sets no style attributes of its own, and its
// vertical layout has no data-has-label. Style attributes the case gives are kept.
export function asPorted(markup: string) {
	return withoutIcons(withSelectClasses(markup))
		.replace(/ data-has-label=""/g, '')
		.replace(/ style="(height:auto;overflow:hidden|--inputValidation-[^"]*)"/g, '');
}

// The port's markup without Svelte's comments and scoping classes, each icon cut to <svg>.
export function asDrawn(markup: string) {
	return withoutComments(withoutIcons(markup))
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '');
}

function withoutIcons(markup: string) {
	return markup.replace(/<svg[^>]*>[\s\S]*?<\/svg>/g, '<svg>');
}

// Markup with each tag's attributes in alphabetical order, read with a pattern, for the server,
// which has no DOM to parse with. Each attribute in this markup is a name, or a name and a value in
// double quotes. The order of attributes means nothing to a browser.
export function withAttributesInOrder(markup: string) {
	return markup.replace(
		/<([a-z][a-z0-9-]*)((?:\s+[^\s"'>/=]+(?:="[^"]*")?)*)\s*(\/?)>/g,
		(_, tag: string, attributes: string, selfClosing: string) => {
			const sorted = (attributes.match(/[^\s"'>/=]+(?:="[^"]*")?/g) ?? []).sort((a, b) =>
				a.split('=')[0].localeCompare(b.split('=')[0])
			);
			return `<${tag}${sorted.map((attribute) => ` ${attribute}`).join('')}${selfClosing}>`;
		}
	);
}
