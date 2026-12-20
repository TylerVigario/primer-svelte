import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import { Stack } from './index.js';
import StackImpl from './Stack.svelte';
import Stacked from './Stacked.test.svelte';
import StackItem from './StackItem.svelte';

describe('Stack, drawn on the server', () => {
	it('is exported from the package entry, with its item as Stack.Item', () => {
		expect(entry.Stack).toBe(StackImpl);
		expect(entry.Stack).toBe(Stack);
		expect(entry.Stack.Item).toBe(StackItem);
	});

	it('draws a div with its defaults, the class it is given and its responsive values', () => {
		const { body } = render(Stacked, {
			props: {
				id: 'mine',
				class: 'mine',
				gap: { narrow: 'none', wide: 'spacious' },
				items: [{ text: 'One', class: 'theirs', grow: true, shrink: { regular: false } }]
			}
		});
		expect(body).toMatch(
			/<div id="mine" data-component="Stack" class="mine Stack svelte-[a-z0-9]+" data-gap-narrow="none" data-gap-wide="spacious" data-direction="vertical" data-align="stretch" data-wrap="nowrap" data-justify="start" data-padding="none">/
		);
		expect(body).toMatch(
			/<div data-component="StackItem" class="theirs StackItem svelte-[a-z0-9]+" data-grow="true" data-shrink-regular="false">(<!---->)*One(<!---->)*<\/div>/
		);
	});

	it('draws the element it is given', () => {
		const { body } = render(Stacked, { props: { as: 'ul', items: [{ as: 'li', text: 'One' }] } });
		expect(body).toMatch(/^(<!--[^>]*-->)*<ul [^>]*data-component="Stack"/);
		expect(body).toMatch(/<li [^>]*data-component="StackItem"[^>]*>(<!---->)*One(<!---->)*<\/li>/);
	});
});
