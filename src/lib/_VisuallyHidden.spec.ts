import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Hidden from './Hidden.test.svelte';

describe('_VisuallyHidden, drawn on the server', () => {
	it('draws a hidden span, or a shown one', () => {
		expect(render(Hidden, { props: { id: 'a' } }).body).toMatch(
			/<span class="InternalVisuallyHidden svelte-[a-z0-9]+" id="a">(<!--[^>]*-->)*Hidden/
		);
		expect(render(Hidden, { props: { isVisible: true, class: 'mine' } }).body).toMatch(
			/<span class="mine svelte-[a-z0-9]+">(<!--[^>]*-->)*Hidden/
		);
	});
});
