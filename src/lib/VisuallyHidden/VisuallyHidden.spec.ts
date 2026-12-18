import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import VisuallyHidden from './VisuallyHidden.svelte';

describe('VisuallyHidden, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.VisuallyHidden).toBe(VisuallyHidden);
	});

	it('draws a span holding what it is given', () => {
		const children = createRawSnippet(() => ({ render: () => '<b>Saved</b>' }));
		const { body } = render(VisuallyHidden, { props: { id: 'label', children } });
		expect(body).toMatch(/<span [^>]*class="VisuallyHidden svelte-[a-z0-9]+"[^>]*><b>Saved<\/b>/);
		expect(body).toMatch(/<span [^>]*id="label"/);
	});
});
