// Primer has no tests of VisuallyHidden; these check its stylesheet in Chromium and WebKit, and
// that it shows what it holds once a key press moves focus into it.
import { createRawSnippet } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import VisuallyHidden from './VisuallyHidden.svelte';
import type { VisuallyHiddenProps } from './types.js';

const html = (markup: string) => createRawSnippet(() => ({ render: () => markup }));

async function draw(props: VisuallyHiddenProps) {
	const { container } = await render(VisuallyHidden, props);
	const span = container.querySelector('span');
	if (!span) throw new Error('No <span> drawn');
	return span;
}

// The span's classes, less the one Svelte scopes its stylesheet with.
function classes(span: Element) {
	return Array.from(span.classList).filter((name) => !name.startsWith('svelte-'));
}

describe('VisuallyHidden', () => {
	it('draws a span with its class after the one it is given', async () => {
		const span = await draw({ class: 'mine', children: html('<b>Saved</b>') });
		expect(classes(span)).toEqual(['mine', 'VisuallyHidden']);
	});

	it('passes on other attributes', async () => {
		const span = await draw({ id: 'label', children: html('<b>Saved</b>') });
		expect(span).toHaveAttribute('id', 'label');
	});

	it('hides what it holds from sight', async () => {
		const span = await draw({ children: html('<b>Saved</b>') });
		const style = getComputedStyle(span);
		expect(style.position).toBe('absolute');
		expect(style.width).toBe('1px');
		expect(style.height).toBe('1px');
		expect(style.overflow).toBe('hidden');
		expect(style.whiteSpace).toBe('nowrap');
		expect(style.clipPath).toBe('inset(50%)');
	});

	it('leaves what it holds to screen readers', async () => {
		await render(VisuallyHidden, {
			children: html('<button>Skip to content</button>')
		});
		await expect.element(page.getByRole('button', { name: 'Skip to content' })).toBeInTheDocument();
	});

	it('shows what it holds while focus is in it, and hides it again after', async () => {
		const span = await draw({
			children: html('<a href="#main">Skip to content</a>')
		});
		await userEvent.keyboard('{Tab}');
		expect(page.getByRole('link', { name: 'Skip to content' }).element()).toHaveFocus();
		expect(getComputedStyle(span).position).toBe('static');
		expect(getComputedStyle(span).clipPath).toBe('none');
		await userEvent.keyboard('{Tab}');
		expect(getComputedStyle(span).position).toBe('absolute');
	});
});
