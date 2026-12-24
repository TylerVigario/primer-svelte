import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import Checkbox from './Checkbox.svelte';
import CheckboxBound from './CheckboxBound.test.svelte';

describe('Checkbox, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Checkbox).toBe(Checkbox);
	});

	it('draws a checkbox input named for its value, with its ARIA states and the class it is given', () => {
		const { body } = render(Checkbox, {
			props: { value: 'tos', required: true, validationStatus: 'error', class: 'mine' }
		});
		expect(body).toMatch(
			/<input type="checkbox" required="" aria-required="true" aria-invalid="true" value="tos" name="tos" data-component="Checkbox" class="mine Input Checkbox svelte-[a-z0-9]+"\/>/
		);
	});

	it('draws an indeterminate checkbox unchecked, with no aria-checked until it is in a browser', () => {
		const { body } = render(Checkbox, { props: { checked: true, indeterminate: true } });
		expect(body).not.toMatch(/checked=""|aria-checked/);
	});

	// Primer's draws checked="" for a checked prop of true, from react-dom/server's
	// renderToStaticMarkup, and leaves it out for false.
	it('draws a bound checkbox checked when its binding is, and unchecked when it is not', () => {
		expect(render(CheckboxBound, { props: { start: true } }).body).toMatch(
			/<input type="checkbox" checked="" [^>]*aria-label="Bound"/
		);
		expect(render(CheckboxBound, { props: { start: false } }).body).not.toMatch(/checked=""/);
	});

	it('draws a bound checkbox unchecked while indeterminate', () => {
		const { body } = render(CheckboxBound, { props: { start: true, indeterminate: true } });
		expect(body).not.toMatch(/checked=""|aria-checked/);
	});
});
