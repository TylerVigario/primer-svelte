// @primer/react 38.50.0's own tests (packages/react/src/Avatar/Avatar.test.tsx), case by case, and
// tests of the markup and the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	avatars,
	primerMarkup,
	withSortedAttributes
} from '../../testing/AvatarMarkup.js';
import Avatar from './Avatar.svelte';
import type { AvatarProps } from './types.js';

// A picture 300 pixels each way, larger than any avatar drawn here.
const src = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"/>')}`;

// The widths at each edge of Primer's viewport ranges: narrow below 768px, wide from 1400px.
const widths = { narrow: 767, regular: 768, lastRegular: 1399, wide: 1400 };

async function draw(props: Partial<AvatarProps> = {}) {
	const drawn = await render(Avatar, { src, ...props });
	const avatar = drawn.container.firstElementChild;
	if (!(avatar instanceof HTMLImageElement)) throw new Error('No Avatar drawn');
	await avatar.decode();
	return { ...drawn, avatar };
}

// How wide and high the avatar is at each edge of the viewport ranges.
async function sizes(avatar: HTMLImageElement) {
	const drawn: Record<string, string> = {};
	for (const [name, width] of Object.entries(widths)) {
		await page.viewport(width, 720);
		const style = getComputedStyle(avatar);
		drawn[name] = `${style.width} ${style.height}`;
	}
	return drawn;
}

beforeEach(() => {
	Object.assign(document.documentElement.dataset, {
		colorMode: 'light',
		lightTheme: 'light',
		darkTheme: 'dark'
	});
});

afterEach(async () => {
	for (const name of ['colorMode', 'lightTheme', 'darkTheme'])
		delete document.documentElement.dataset[name];
	document.getElementById('page-style')?.remove();
	await page.viewport(1280, 720);
});

describe('Avatar', () => {
	it('renders with the custom className', async () => {
		const { avatar } = await draw({ class: 'test-class' });
		expect(avatar).toHaveClass('Avatar', 'test-class');
	});

	it('renders Avatar with data-component attribute', async () => {
		await render(Avatar, { src: 'primer.png', alt: '', 'data-testid': 'avatar' });
		await expect.element(page.getByTestId('avatar')).toHaveAttribute('data-component', 'Avatar');
	});

	it('renders small by default', async () => {
		const size = 20;
		await render(Avatar, { src: 'primer.png', 'data-testid': 'avatar' });
		const avatar = page.getByTestId('avatar');
		await expect.element(avatar).toHaveAttribute('width', size.toString());
		await expect.element(avatar).toHaveAttribute('height', size.toString());
	});

	it('respects the size prop', async () => {
		await render(Avatar, { size: 40, src: 'primer.png', alt: 'github', 'data-testid': 'avatar' });
		const avatar = page.getByTestId('avatar');
		await expect.element(avatar).toHaveAttribute('width', '40');
		await expect.element(avatar).toHaveAttribute('height', '40');
	});

	it('passes through the src prop', async () => {
		await render(Avatar, { src: 'primer.png', alt: '', 'data-testid': 'avatar' });
		await expect.element(page.getByTestId('avatar')).toHaveAttribute('src', 'primer.png');
	});

	it('should support the `style` prop without overriding internal styles', async () => {
		await render(Avatar, {
			'data-testid': 'avatar',
			src: 'primer.png',
			style: 'background: black'
		});
		const avatar = page.getByTestId('avatar');
		// Test that both the custom CSS property and the style prop are applied
		await expect.element(avatar).toHaveStyle('--avatarSize-regular: 20px');
		const style = (avatar.element() as HTMLElement).style;
		expect(style.getPropertyValue('--avatarSize-regular')).toBe('20px');
		expect(style.background).toBe('black');
	});
});

describe("Avatar, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(avatars)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await render(Avatar, props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('is a circle of its size at any width, with a hairline around it', async () => {
		const { avatar } = await draw({ size: 40 });
		expect(new Set(Object.values(await sizes(avatar)))).toEqual(new Set(['40px 40px']));
		const style = getComputedStyle(avatar);
		expect(style.borderTopLeftRadius).toBe('50%');
		expect(style.display).toBe('inline-block');
		expect(style.verticalAlign).toBe('middle');
		expect(style.boxShadow).toMatch(/ 0px 0px 0px 1px$/);
	});

	it.each([
		[20, '4px'],
		[29, '5px'],
		[48, '6px']
	])('rounds the corners of a square of %ipx by %s', async (size, radius) => {
		const { avatar } = await draw({ square: true, size });
		expect(getComputedStyle(avatar).borderTopLeftRadius).toBe(radius);
	});

	it('takes the size given for each viewport range', async () => {
		const { avatar } = await draw({ size: { narrow: 16, regular: 32, wide: 48 } });
		expect(await sizes(avatar)).toEqual({
			narrow: '16px 16px',
			regular: '32px 32px',
			lastRegular: '32px 32px',
			wide: '48px 48px'
		});
	});

	it.each([
		['wide', { narrow: 16, regular: 32 }, [16, 32, 32, 32]],
		['regular', { narrow: 16, wide: 48 }, [16, 20, 20, 48]],
		['narrow', { regular: 32, wide: 48 }, [20, 32, 32, 48]],
		['regular and wide', { narrow: 16 }, [16, 20, 20, 20]],
		['narrow and wide', { regular: 32 }, [20, 32, 32, 32]],
		['narrow and regular', { wide: 48 }, [20, 20, 20, 48]]
	])('is never the size of its picture, given no size for %s', async (_, size, expected) => {
		const { avatar } = await draw({ size, square: true });
		expect(Object.values(await sizes(avatar))).toEqual(expected.map((px) => `${px}px ${px}px`));
		expect(getComputedStyle(avatar).borderTopLeftRadius).not.toBe('0px');
	});

	it('follows its size as it changes, between one size and several', async () => {
		const { avatar, rerender } = await draw();
		await rerender({ size: { narrow: 16, regular: 32, wide: 48 } });
		expect(getComputedStyle(avatar).width).toBe('32px');
		expect(avatar).not.toHaveAttribute('width');
		await rerender({ size: 24, square: true });
		expect(getComputedStyle(avatar).width).toBe('24px');
		expect(avatar).toHaveAttribute('width', '24');
		expect(avatar).not.toHaveAttribute('data-responsive');
		expect(getComputedStyle(avatar).borderTopLeftRadius).toBe('4px');
	});

	it('gives way to any class the page styles it with', async () => {
		const sheet = Object.assign(document.createElement('style'), {
			id: 'page-style',
			textContent: '.mine { border-radius: 1px; }'
		});
		document.head.append(sheet);
		const { avatar } = await draw({ class: 'mine' });
		expect(getComputedStyle(avatar).borderTopLeftRadius).toBe('1px');
	});
});
