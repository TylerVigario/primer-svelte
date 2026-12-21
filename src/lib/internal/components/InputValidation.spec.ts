import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Validated from './Validated.test.svelte';

describe('InputValidation, drawn on the server', () => {
	it('draws its icon and text with no style attribute, which a Content Security Policy may refuse', () => {
		const { body } = render(Validated, { props: { validationStatus: 'success' } });
		expect(body).toMatch(
			/<span class="InputValidation Text svelte-[a-z0-9]+" data-validation-status="success">(<!--[^>]*-->)*<span aria-hidden="true" class="ValidationIcon svelte-[a-z0-9]+">/
		);
		expect(body).toMatch(/<span id="message" class="ValidationText svelte-[a-z0-9]+">/);
		expect(body).not.toContain('style=');
	});

	it("puts the attributes it is given where Primer's markup has them", () => {
		// Primer's: <span class="mine prc-components-InputValidation-kbli- prc-Text-Text-9mHv3"
		// data-component="Thing.Validation" title="Why" aria-live="polite"
		// data-validation-status="error" style="outline:1px solid">
		const { body } = render(Validated, {
			props: {
				validationStatus: 'error',
				class: 'mine',
				title: 'Why',
				'aria-live': 'polite',
				'data-component': 'Thing.Validation',
				style: 'outline: 1px solid'
			}
		});
		expect(body).toMatch(
			/<span class="mine InputValidation Text svelte-[a-z0-9]+" data-component="Thing.Validation" title="Why" aria-live="polite" data-validation-status="error" style="outline: 1px solid;?">/
		);
	});
});
