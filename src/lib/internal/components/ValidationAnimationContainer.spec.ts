import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Shown from './Shown.test.svelte';

describe('ValidationAnimationContainer, drawn on the server', () => {
	it('draws nothing unless it is shown', () => {
		expect(render(Shown, { props: { show: false } }).body).not.toContain('content');
	});

	it('draws what it holds, with no style attribute, which a Content Security Policy may refuse', () => {
		const { body } = render(Shown, { props: { show: true, class: 'mine' } });
		expect(body).toMatch(
			/^(<!--[^>]*-->)*<div class="mine svelte-[a-z0-9]+"><div data-show="" class="Animation svelte-[a-z0-9]+">(<!--[^>]*-->)*content/
		);
		expect(body).not.toContain('style=');
	});
});
