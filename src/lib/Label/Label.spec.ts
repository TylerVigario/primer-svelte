import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import Label from './Label.svelte';
import LabelText from './LabelText.test.svelte';

describe('Label, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Label).toBe(Label);
	});

	it('draws a span with its size, colour and the class it is given', () => {
		const { body } = render(LabelText, {
			props: { text: 'Done', class: 'mine', variant: 'done', size: 'large' }
		});
		expect(body).toMatch(
			/<span class="mine Label svelte-[a-z0-9]+" data-size="large" data-variant="done" data-component="Label">(<!---->)*Done(<!---->)*<\/span>/
		);
	});

	it('draws a button that submits no form', () => {
		const { body } = render(LabelText, { props: { text: 'Filter', as: 'button' } });
		expect(body).toMatch(/<button [^>]*type="button"[^>]*>(<!---->)*Filter(<!---->)*<\/button>/);
	});
});
