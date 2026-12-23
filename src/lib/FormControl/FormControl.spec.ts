import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import {
	asDrawn,
	asPorted,
	formControls,
	primerMarkup,
	withAttributesInOrder
} from '../../testing/FormControlMarkup.js';
import FormControlImpl from './FormControl.svelte';
import FormControlCaption from './FormControlCaption.svelte';
import { useFormControlForwardedProps } from './FormControlContext.js';
import FormControlLabel from './FormControlLabel.svelte';
import FormControlLeadingVisual from './FormControlLeadingVisual.svelte';
import FormControls from './FormControls.test.svelte';
import FormControlValidation from './FormControlValidation.svelte';
import { FormControl } from './index.js';

describe('FormControl, drawn on the server', () => {
	it('is exported from the package entry, with its parts and hook as Primer names them', () => {
		expect(entry.FormControl).toBe(FormControlImpl);
		expect(entry.FormControl).toBe(FormControl);
		expect(entry.FormControl.Caption).toBe(FormControlCaption);
		expect(entry.FormControl.Label).toBe(FormControlLabel);
		expect(entry.FormControl.LeadingVisual).toBe(FormControlLeadingVisual);
		expect(entry.FormControl.Validation).toBe(FormControlValidation);
		expect(entry.useFormControlForwardedProps).toBe(useFormControlForwardedProps);
	});

	for (const [shape, props] of Object.entries(formControls)) {
		it(`draws Primer's markup, but for its departure: ${shape}`, () => {
			const { body } = render(FormControls, { props });
			expect(withAttributesInOrder(asDrawn(body))).toBe(
				withAttributesInOrder(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('departs from Primer in leaving out data-has-label, which Primer sets on a vertical FormControl whose label is shown', () => {
		for (const [shape, props] of Object.entries(formControls)) {
			const primer = primerMarkup[shape as keyof typeof primerMarkup];
			const shown = props.fc?.layout !== 'horizontal' && !props.label?.visuallyHidden;
			expect(primer.includes(' data-has-label=""'), shape).toBe(shown);
			expect(render(FormControls, { props }).body).not.toContain('data-has-label');
		}
	});

	it('draws loose text after its input, which Primer leaves out', () => {
		const { body } = render(FormControls, {
			props: { ...formControls.vertical, text: 'Loose text' }
		});
		expect(asDrawn(body)).toMatch(/<\/span>Loose text<\/div>$/);
	});

	it("lists its input's own aria-describedby ids first on the server, as in the browser", () => {
		const { body } = render(FormControls, {
			props: {
				fc: { id: 'c', layout: 'horizontal' },
				label: { text: 'Check' },
				input: { type: 'checkbox', props: { 'aria-describedby': 'note' } },
				caption: { text: 'Hint' }
			}
		});
		expect(body).toContain('aria-describedby="note c-caption"');
	});

	// A part tells the FormControl its own id in the browser, where the FormControl's specs test it.
	it('describes its input by the ids derived from its own on the server, as Primer does, when a part has its own', () => {
		const { body } = render(FormControls, { props: formControls.ownIds });
		expect(body).toContain('aria-describedby="f-validationMessage f-caption"');
		expect(body).toMatch(/id="cap"/);
		expect(body).toMatch(/id="val"/);
	});

	// Primer logs it on the server too; the port's FormControl logs it in the browser, where the
	// FormControl's specs test it. The test setup fails a test that writes to the console.
	it('logs nothing of a missing label on the server', () => {
		const { body } = render(FormControls, {
			props: { fc: { id: 'f' }, input: { type: 'select' } }
		});
		expect(body).toContain('<select');
	});
});
