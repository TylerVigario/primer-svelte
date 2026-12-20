import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import Text from './Text.svelte';
import TextWords from './TextWords.test.svelte';

describe('Text, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Text).toBe(Text);
	});

	it('draws a span with its size, weight, white-space and the class it is given', () => {
		const { body } = render(TextWords, {
			props: {
				text: 'Hello',
				class: 'mine',
				size: 'small',
				weight: 'semibold',
				whiteSpace: 'nowrap'
			}
		});
		expect(body).toMatch(
			/<span class="mine Text svelte-[a-z0-9]+" data-component="Text" data-size="small" data-weight="semibold" data-white-space="nowrap">(<!---->)*Hello(<!---->)*<\/span>/
		);
	});

	it('draws the element it is given', () => {
		const { body } = render(TextWords, { props: { text: 'Hello', as: 'p' } });
		expect(body).toMatch(
			/<p class="Text svelte-[a-z0-9]+" data-component="Text">(<!---->)*Hello(<!---->)*<\/p>/
		);
	});
});
