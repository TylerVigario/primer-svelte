// Test helpers, outside the package: what Primer draws for a RadioGroup, and how to compare it
// with what the port draws.

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// group that RadioGroup's specs draw, with a <span>A</span> as its only input.
export const primerMarkup = {
	labelled:
		'<div><fieldset data-component="RadioGroup" class="prc-CheckboxOrRadioGroup-GroupFieldset-wQbrJ"><legend class="prc-CheckboxOrRadioGroup-GroupLegend-qbh-X" data-legend-visible=""><span class="prc-CheckboxOrRadioGroup-RadioGroupLabel-C-0pm" data-component="RadioGroup.Label">Size</span></legend><div class="prc-CheckboxOrRadioGroup-Body-S3dlj"><span>A</span></div></fieldset></div>',
	hiddenLabel:
		'<div><fieldset data-component="RadioGroup" class="prc-CheckboxOrRadioGroup-GroupFieldset-wQbrJ"><legend class="prc-CheckboxOrRadioGroup-GroupLegend-qbh-X"><span class="prc-CheckboxOrRadioGroup-RadioGroupLabel-C-0pm prc-src-InternalVisuallyHidden-2YaI6" data-component="RadioGroup.Label">Size</span></legend><div class="prc-CheckboxOrRadioGroup-Body-S3dlj"><span>A</span></div></fieldset></div>',
	everything:
		'<div><fieldset data-component="RadioGroup" class="mine prc-CheckboxOrRadioGroup-GroupFieldset-wQbrJ" data-validation="" disabled=""><legend class="prc-CheckboxOrRadioGroup-GroupLegend-qbh-X" data-legend-visible=""><span class="lab prc-CheckboxOrRadioGroup-RadioGroupLabel-C-0pm" title="required field" data-label-disabled="" data-component="RadioGroup.Label"><div data-component="Stack" class="prc-Stack-Stack-UQ9k6" data-gap="none" data-direction="horizontal" data-align="stretch" data-wrap="nowrap" data-justify="start" data-padding="none"><div class="prc-CheckboxOrRadioGroup-GroupLabelChildren-ObjCg">Size</div><span>*</span></div></span><span class="prc-src-InternalVisuallyHidden-2YaI6">, required</span><span class="cap prc-CheckboxOrRadioGroup-CheckboxOrRadioGroupCaption-txKKq prc-Text-Text-9mHv3" data-component="RadioGroup.Caption" id="g-caption">Pick one</span><span class="prc-src-InternalVisuallyHidden-2YaI6">Wrong</span></legend><div class="prc-CheckboxOrRadioGroup-Body-S3dlj"><span>A</span></div></fieldset><div aria-hidden="true" style="height:auto;overflow:hidden"><div data-show="" class="prc-components-Animation-e139d"><span class="prc-components-InputValidation-kbli- prc-Text-Text-9mHv3" data-component="RadioGroup.Validation" data-validation-status="error"><span aria-hidden="true" class="prc-components-ValidationIcon-sv29w" style="--inputValidation-iconSize:16"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-alert-fill" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M4.855.708c.5-.896 1.79-.896 2.29 0l4.675 8.351a1.312 1.312 0 0 1-1.146 1.954H1.33A1.313 1.313 0 0 1 .183 9.058ZM7 7V3H5v4Zm-1 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"></path></svg></span><span id="g-validationMessage" class="prc-components-ValidationText-JEfut" style="--inputValidation-lineHeight:1.3333333333333333">Wrong</span></span></div></div></div>',
	success:
		'<div><fieldset data-component="RadioGroup" class="prc-CheckboxOrRadioGroup-GroupFieldset-wQbrJ" data-validation=""><legend class="prc-CheckboxOrRadioGroup-GroupLegend-qbh-X" data-legend-visible=""><span class="prc-CheckboxOrRadioGroup-RadioGroupLabel-C-0pm" data-component="RadioGroup.Label">Size</span><span class="prc-src-InternalVisuallyHidden-2YaI6">Good</span></legend><div class="prc-CheckboxOrRadioGroup-Body-S3dlj"><span>A</span></div></fieldset><div aria-hidden="true" style="height:auto;overflow:hidden"><div data-show="" class="prc-components-Animation-e139d"><span class="prc-components-InputValidation-kbli- prc-Text-Text-9mHv3" data-component="RadioGroup.Validation" data-validation-status="success"><span aria-hidden="true" class="prc-components-ValidationIcon-sv29w" style="--inputValidation-iconSize:16"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-check-circle-fill" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M6 0a6 6 0 1 1 0 12A6 6 0 0 1 6 0Zm-.705 8.737L9.63 4.403 8.392 3.166 5.295 6.263l-1.7-1.702L2.356 5.8l2.938 2.938Z"></path></svg></span><span id="g-validationMessage" class="prc-components-ValidationText-JEfut" style="--inputValidation-lineHeight:1.3333333333333333">Good</span></span></div></div></div>',
	unlabelled:
		'<div><div data-component="RadioGroup" class="prc-CheckboxOrRadioGroup-GroupFieldset-wQbrJ" data-validation=""><span class="prc-CheckboxOrRadioGroup-CheckboxOrRadioGroupCaption-txKKq prc-Text-Text-9mHv3" data-component="RadioGroup.Caption" id="g-caption">Pick one</span><span class="prc-src-InternalVisuallyHidden-2YaI6" id="g-requiredMessage">Required</span><div class="prc-CheckboxOrRadioGroup-Body-S3dlj" aria-labelledby="ext" aria-describedby="g-validationMessage g-caption g-requiredMessage" as="div" role="group"><span>A</span></div></div><div aria-hidden="false" style="height:auto;overflow:hidden"><div data-show="" class="prc-components-Animation-e139d"><span class="prc-components-InputValidation-kbli- prc-Text-Text-9mHv3" data-component="RadioGroup.Validation" data-validation-status="error"><span aria-hidden="true" class="prc-components-ValidationIcon-sv29w" style="--inputValidation-iconSize:16"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-alert-fill" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M4.855.708c.5-.896 1.79-.896 2.29 0l4.675 8.351a1.312 1.312 0 0 1-1.146 1.954H1.33A1.313 1.313 0 0 1 .183 9.058ZM7 7V3H5v4Zm-1 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"></path></svg></span><span id="g-validationMessage" class="prc-components-ValidationText-JEfut" style="--inputValidation-lineHeight:1.3333333333333333">Wrong</span></span></div></div></div>',
	bare: '<div><div data-component="RadioGroup" class="prc-CheckboxOrRadioGroup-GroupFieldset-wQbrJ"><div class="prc-CheckboxOrRadioGroup-Body-S3dlj" aria-labelledby="ext" aria-describedby="" as="div" role="group"><span>A</span></div></div></div>'
};

// Primer's markup with its CSS modules' hashed class names as this port names them, each icon
// cut to <svg>, and with what the port departs from: it sets no style attributes, and its legend
// has no data-legend-visible.
export function asPorted(markup: string) {
	return withoutIcons(markup)
		.replace(/prc-[A-Za-z]+-([A-Za-z]+)-[\w-]{5}(?=[ "])/g, '$1')
		.replace(/ data-legend-visible=""/g, '')
		.replace(/ style="[^"]*"/g, '');
}

// The port's markup without Svelte's comments and scoping classes, each icon cut to <svg>.
export function asDrawn(markup: string) {
	return withoutComments(withoutIcons(markup))
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '');
}

// Cut until none is left, so that cutting one comment can't leave the start of another.
export function withoutComments(markup: string) {
	let cut = markup;
	let previous;
	do {
		previous = cut;
		cut = cut.replace(/<!--[\s\S]*?-->/g, '');
	} while (cut !== previous);
	return cut;
}

function withoutIcons(markup: string) {
	return markup.replace(/<svg[^>]*>[\s\S]*?<\/svg>/g, '<svg>');
}

// Markup with each element's attributes in alphabetical order, for comparing what Svelte draws in
// the browser, which sets some attributes in a different order from its server. The order of
// attributes means nothing to a browser. Only for the browser: it parses with the DOM.
export function withSortedAttributes(markup: string) {
	const template = document.createElement('template');
	template.innerHTML = markup;
	for (const element of template.content.querySelectorAll('*')) {
		const attributes = [...element.attributes]
			.map(({ name, value }) => [name, value])
			.sort(([a], [b]) => a.localeCompare(b));
		for (const [name] of attributes) element.removeAttribute(name);
		for (const [name, value] of attributes) element.setAttribute(name, value);
	}
	return template.innerHTML;
}
