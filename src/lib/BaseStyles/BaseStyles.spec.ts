import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import BaseStyles from './BaseStyles.svelte';

const children = createRawSnippet(() => ({ render: () => '<p>Hello</p>' }));

describe('BaseStyles, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.BaseStyles).toBe(BaseStyles);
	});

	it('draws its root and what it holds', () => {
		const { body } = render(BaseStyles, { props: { children } });
		expect(body).toMatch(/<div [^>]*class="BaseStyles"/);
		expect(body).toMatch(/<div [^>]*data-portal-root="true"/);
		expect(body).toContain('<p>Hello</p>');
	});

	it('sets no style attribute unless it is given a colour or a style', () => {
		expect(render(BaseStyles, { props: { children } }).body).not.toMatch(/ style=/);
		expect(render(BaseStyles, { props: { children, color: 'red' } }).body).toMatch(
			/ style="--BaseStyles-fgColor: red;"/
		);
	});
});
