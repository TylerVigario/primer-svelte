// Tests of Primer's own hidden text, which @primer/react 38.50.0 has no tests of its own for.
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Hidden from './Hidden.test.svelte';

async function draw(props: Parameters<typeof Hidden>[1] = {}) {
	const { container } = await render(Hidden, props);
	const root = container.firstElementChild;
	if (!(root instanceof HTMLElement)) throw new Error('Nothing drawn');
	return root;
}

afterEach(() => {
	document.getElementById('page-style')?.remove();
});

describe('_VisuallyHidden', () => {
	it('hides a span from sight, not from screen readers', async () => {
		const root = await draw({ id: 'hidden' });
		expect(root.nodeName).toBe('SPAN');
		expect(root).toHaveClass('InternalVisuallyHidden');
		const style = getComputedStyle(root);
		expect(style.position).toBe('absolute');
		expect(style.width).toBe('1px');
		expect(style.height).toBe('1px');
		expect(style.paddingTop).toBe('0px');
		expect(style.marginTop).toBe('-1px');
		expect(style.overflow).toBe('hidden');
		expect(style.clip).toBe('rect(0px, 0px, 0px, 0px)');
		expect(style.whiteSpace).toBe('nowrap');
		expect(style.borderTopWidth).toBe('0px');
		await expect.element(page.getByText('Hidden')).toBeInTheDocument();
	});

	it('stays hidden while it has focus', async () => {
		const root = await draw({ tabindex: 0 });
		root.focus();
		expect(document.activeElement).toBe(root);
		expect(getComputedStyle(root).position).toBe('absolute');
	});

	it('shows when it is visible, with the class and attributes it is given', async () => {
		const root = await draw({ isVisible: true, class: 'mine', title: 'Shown' });
		expect(root).not.toHaveClass('InternalVisuallyHidden');
		expect(root).toHaveClass('mine');
		expect(root).toHaveAttribute('title', 'Shown');
		expect(getComputedStyle(root).position).toBe('static');
	});

	it('draws the element it is given', async () => {
		const root = await draw({ as: 'div' });
		expect(root.nodeName).toBe('DIV');
		expect(root).toHaveClass('InternalVisuallyHidden');
	});

	it("hides it over the app's own styles for spans", async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = 'span { padding: 20px; border: 2px solid; }';
		document.head.append(style);
		const root = await draw();
		expect(getComputedStyle(root).paddingTop).toBe('0px');
		expect(getComputedStyle(root).borderTopWidth).toBe('0px');
	});

	it("isn't outranked by one class of the app's own", async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = '.mine { position: static; width: 40px; }';
		document.head.append(style);
		const root = await draw({ class: 'mine' });
		expect(getComputedStyle(root).position).toBe('absolute');
		expect(getComputedStyle(root).width).toBe('1px');
	});
});
