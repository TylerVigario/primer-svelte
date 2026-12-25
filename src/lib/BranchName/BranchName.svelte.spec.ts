// @primer/react 38.50.0's own tests (packages/react/src/BranchName/__tests__/BranchName.test.tsx),
// case by case, and tests of the markup and the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	branchNames,
	primerMarkup,
	withSortedAttributes,
	type BranchNameCase
} from '../../testing/BranchNameMarkup.js';
import BranchNameWords from './BranchNameWords.test.svelte';

async function draw(props: BranchNameCase = {}) {
	// As `props`, since `target` is an option of render's too.
	const drawn = await render(BranchNameWords, { props });
	const name = drawn.container.firstElementChild;
	if (!(name instanceof HTMLElement)) throw new Error('No BranchName drawn');
	return { ...drawn, name };
}

// What a token computes to here, for one property.
function token(name: string, property: string) {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('span');
	probe.style.setProperty(property, `var(${name})`);
	document.body.append(probe);
	const value = getComputedStyle(probe).getPropertyValue(property);
	probe.remove();
	return value;
}

function pageStyle(rules: string) {
	const style = document.createElement('style');
	style.id = 'page-style';
	style.textContent = rules;
	document.head.append(style);
}

beforeEach(() => {
	Object.assign(document.documentElement.dataset, {
		colorMode: 'light',
		lightTheme: 'light',
		darkTheme: 'dark'
	});
});

afterEach(() => {
	for (const name of ['colorMode', 'lightTheme', 'darkTheme'])
		delete document.documentElement.dataset[name];
	document.getElementById('page-style')?.remove();
});

describe('BranchName', () => {
	it('renders with the custom className', async () => {
		const { name } = await draw({ class: 'test-class' });
		expect(name).toHaveClass('BranchName', 'test-class');
	});

	it('renders an <a> by default', async () => {
		const { name } = await draw();
		expect(name.nodeName).toEqual('A');
	});

	it('renders data-component attribute', async () => {
		const { container } = await draw();
		expect(container.querySelector('[data-component="BranchName"]')).toBeInTheDocument();
	});
});

describe("BranchName, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(branchNames)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await draw(props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('is a link by its name, and a button by its name, which can be pressed', async () => {
		const { rerender } = await draw({ href: '#main', text: 'main' });
		await expect.element(page.getByRole('link', { name: 'main' })).toBeInTheDocument();
		const onclick = vi.fn();
		await rerender({ as: 'button', type: 'button', href: undefined, onclick });
		await userEvent.click(page.getByRole('button', { name: 'main' }));
		expect(onclick).toHaveBeenCalledOnce();
	});

	it('follows its element, attributes and text as they change', async () => {
		const { container, rerender } = await draw({ href: '#main', text: 'main' });
		await rerender({ href: '#next', text: 'next' });
		expect(container.firstElementChild).toHaveAttribute('href', '#next');
		expect(container.firstElementChild).toHaveTextContent('next');
		await rerender({ as: 'span', href: undefined });
		expect(container.children).toHaveLength(1);
		expect(container.firstElementChild!.nodeName).toBe('SPAN');
		expect(container.firstElementChild).toHaveTextContent('next');
	});

	it("draws its type, space and shape from Primer's tokens", async () => {
		const { name } = await draw({ href: '#', text: 'main' });
		const style = getComputedStyle(name);
		expect(style.display).toBe('inline-block');
		expect(style.padding).toBe('2px 6px');
		expect(style.fontFamily).toBe(token('--fontStack-monospace', 'font-family'));
		expect(style.fontSize).toBe('12px');
		expect(style.textDecorationLine).toBe('none');
		expect(style.borderTopLeftRadius).toBe('6px');
		expect(style.backgroundColor).toBe(token('--bgColor-accent-muted', 'background-color'));
	});

	it.each([
		['a', '--fgColor-link'],
		['span', '--fgColor-muted'],
		['p', '--fgColor-muted'],
		['button', '--fgColor-muted']
	] as const)('is, as %s, in %s', async (as, color) => {
		const { name } = await draw({ as, text: 'main' });
		expect(getComputedStyle(name).color).toBe(token(color, 'color'));
	});

	// Primer's keeps the browser's border, 2 pixels wide.
	it('has no border as a button, so that it is the size it is as a link', async () => {
		const { name: link } = await draw({ href: '#', text: 'main' });
		const { name: button } = await draw({ as: 'button', type: 'button', text: 'main' });
		expect(getComputedStyle(button).borderTopWidth).toBe('0px');
		const [asLink, asButton] = [link, button].map((name) => name.getBoundingClientRect());
		expect(asButton.height).toBeCloseTo(asLink.height, 1);
		expect(asButton.width).toBeCloseTo(asLink.width, 1);
	});

	it("gives a button the border of a page's own class", async () => {
		pageStyle('.mine { border: 3px solid rgb(1 2 3); }');
		const { name } = await draw({ as: 'button', type: 'button', class: 'mine', text: 'main' });
		expect(getComputedStyle(name).borderTopWidth).toBe('3px');
	});
});
