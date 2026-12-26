// @primer/react 38.50.0's own tests (packages/react/src/SkeletonAvatar/SkeletonAvatar.test.tsx), case
// by case, and tests of the markup, of the stylesheet, which Primer checks by screenshot, and of where
// the port departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import type { ComponentProps } from 'svelte';
import { cdp, page, server } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	skeletonAvatars,
	withSortedAttributes
} from '../../testing/SkeletonAvatarMarkup.js';
import { DEFAULT_AVATAR_SIZE } from '../Avatar/defaultSize.js';
import type { AvatarProps } from '../Avatar/types.js';
import type { AvatarStackProps } from '../AvatarStack/types.js';
import SkeletonBox from '../Skeleton/SkeletonBox.svelte';
import InLine from './InLine.test.svelte';
import SkeletonAvatarHolding from './SkeletonAvatarHolding.test.svelte';
import Stacked from './Stacked.test.svelte';

async function draw(props: ComponentProps<typeof SkeletonAvatarHolding> = {}) {
	const drawn = await render(SkeletonAvatarHolding, { 'data-testid': 'avatar', ...props });
	const avatar = drawn.container.querySelector<HTMLElement>('.SkeletonAvatar')!;
	return { ...drawn, avatar, style: getComputedStyle(avatar) };
}

const skeleton = page.getByTestId('avatar');

// In light, --skeletonLoader-bgColor.
const gray = 'rgba(129, 139, 152, 0.1)';
const none = 'rgba(0, 0, 0, 0)';

// The widths at each edge of Primer's viewport ranges: narrow below 768px, wide from 1400px.
const widths = [767, 768, 1399, 1400];

const several = { narrow: 16, regular: 32, wide: 56 };

beforeEach(() => {
	Object.assign(document.documentElement.dataset, {
		colorMode: 'light',
		lightTheme: 'light',
		darkTheme: 'dark'
	});
	// As Primer's BaseStyles sizes everything.
	const sheet = Object.assign(document.createElement('style'), {
		id: 'page-style',
		textContent: '* { box-sizing: border-box; }'
	});
	document.head.append(sheet);
});

afterEach(async () => {
	for (const name of ['colorMode', 'lightTheme', 'darkTheme'])
		delete document.documentElement.dataset[name];
	document.getElementById('page-style')?.remove();
	await page.viewport(1280, 720);
});

describe('SkeletonAvatar', () => {
	it('renders with the custom className', async () => {
		const { avatar } = await draw({ class: 'test-class' });
		expect(avatar).toHaveClass('SkeletonAvatar', 'test-class');
	});

	it('renders data-component attribute', async () => {
		await draw();
		await expect.element(skeleton).toHaveAttribute('data-component', 'SkeletonAvatar');
	});

	it('applies the given size', async () => {
		const { style } = await draw({ size: 48 });
		expect(style.getPropertyValue('--avatarSize-regular')).toBe('48px');
	});

	it('uses the default size when size is not provided', async () => {
		const { style } = await draw();
		expect(style.getPropertyValue('--avatarSize-regular')).toBe(`${DEFAULT_AVATAR_SIZE}px`);
	});

	it('renders as a square when square prop is true', async () => {
		await draw({ square: true });
		await expect.element(skeleton).toHaveAttribute('data-square');
	});

	it('spreads extra props on the outermost element', async () => {
		await draw();
		await expect.element(skeleton).toHaveAttribute('data-testid', 'avatar');
	});

	it.each([
		{ square: false, borderRadius: '50%' },
		{ square: true, borderRadius: '6px' }
	])('preserves size and shape with square=$square', async ({ square, borderRadius }) => {
		await draw({ size: 40, square });
		await expect
			.element(skeleton)
			.toHaveStyle({ width: '40px', height: '40px', borderRadius, display: 'inline-block' });
	});

	it('preserves dimension overrides and inline styles', async () => {
		await draw({ size: 40, height: 32, width: 32, style: 'height: 24px' });
		await expect.element(skeleton).toHaveStyle({ width: '32px', height: '24px' });
	});

	it('shares the loading appearance without sharing box geometry', async () => {
		const { avatar } = await draw({ size: 40 });
		await render(SkeletonBox, { 'data-testid': 'box' });
		const box = page.getByTestId('box');
		await expect
			.element(skeleton)
			.toHaveStyle({ width: '40px', height: '40px', borderRadius: '50%' });
		await expect
			.element(box)
			.toHaveStyle({ height: '16px', borderRadius: '3px', display: 'block' });

		// The shimmer layer paints the loading appearance; the avatar clips it to its shape
		expect(getComputedStyle(avatar).overflow).toBe('hidden');
		const avatarStyles = getComputedStyle(avatar, '::before');
		const boxStyles = getComputedStyle(box.element(), '::before');
		expect(avatarStyles.backgroundColor).not.toBe(none);
		expect(avatarStyles.backgroundColor).toBe(boxStyles.backgroundColor);
		// Svelte scopes the name of each component's keyframes.
		expect(avatarStyles.animationName).toMatch(/shimmer$/);
		expect(boxStyles.animationName).toMatch(/shimmer$/);
		expect(avatarStyles.maskImage).not.toBe('none');
		expect(avatarStyles.maskImage).toBe(boxStyles.maskImage);
	});

	describe('responsive sizing', () => {
		it.each([
			{ width: 600, size: '24px' },
			{ width: 1000, size: '40px' },
			{ width: 1500, size: '64px' }
		])('preserves responsive sizing at $width px', async ({ width, size }) => {
			await page.viewport(width, 600);
			await draw({ size: { narrow: 24, regular: 40, wide: 64 } });
			await expect
				.element(skeleton)
				.toHaveStyle({ width: size, height: size, borderRadius: '50%' });
		});
	});
});

describe("SkeletonAvatar, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(skeletonAvatars)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await render(SkeletonAvatarHolding, props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it.each([
		['every range', several, [16, 32, 32, 56]],
		['no wide one', { narrow: 16, regular: 32 }, [16, 32, 32, 32]],
		['no regular one', { narrow: 16, wide: 56 }, [16, 20, 20, 56]],
		['no narrow one', { regular: 32, wide: 56 }, [20, 32, 32, 56]],
		['only a narrow one', { narrow: 16 }, [16, 20, 20, 20]],
		['only a wide one', { wide: 56 }, [20, 20, 20, 56]]
	])('is a size at each edge of the viewport ranges, given %s', async (_, size, expected) => {
		const { style } = await draw({ size });
		for (const [index, width] of widths.entries()) {
			await page.viewport(width, 720);
			expect([style.width, style.height]).toEqual(Array(2).fill(`${expected[index]}px`));
		}
	});

	it.each([
		[16, '4px'],
		[29, '5px'],
		[40, '6px']
	])('rounds the corners of a square of %d pixels by %s', async (size, borderRadius) => {
		const { style } = await draw({ size, square: true });
		expect(style.borderTopLeftRadius).toBe(borderRadius);
	});

	it.each([
		['20', { size: 20 }],
		['32', { size: 32 }],
		['48', { size: 48, square: true }],
		['several', { size: several }]
	])('takes the place of an Avatar on a line of text: %s', async (_, avatar) => {
		const look = async (loaded: boolean) => {
			const { container } = await render(InLine, { ...avatar, loaded });
			const line = container.querySelector('[data-testid="line"]')!;
			const around = line.getBoundingClientRect();
			const inside = line.firstElementChild!.getBoundingClientRect();
			return [around.height, inside.top - around.top, inside.left - around.left, inside.height];
		};
		const loading = await look(false);
		for (const [index, value] of (await look(true)).entries())
			expect(loading[index]).toBeCloseTo(value, 1);
	});

	it('follows its props as they change', async () => {
		const { avatar, style, rerender } = await draw({ size: 48 });
		await rerender({ size: several, square: true });
		expect(style.width).toBe('32px');
		expect(avatar).toHaveAttribute('data-responsive');
		expect(avatar).toHaveAttribute('data-square');
		await rerender({ size: 24, square: false });
		expect(style.width).toBe('24px');
		expect(avatar).not.toHaveAttribute('data-responsive');
		expect(avatar).not.toHaveAttribute('data-square');
		await rerender({ size: 24, width: 60 });
		expect([style.width, style.height]).toEqual(['60px', '24px']);
		await rerender({ size: 24, width: undefined, height: '3em' });
		expect([style.width, style.height]).toEqual(['24px', '48px']);
	});

	it('gives way to any class the page styles it with', async () => {
		const sheet = document.createElement('style');
		sheet.textContent = '.mine { width: 70px; border-radius: 1px; display: block; }';
		document.head.prepend(sheet);
		const { style } = await draw({ class: 'mine' });
		expect([style.width, style.borderTopLeftRadius, style.display]).toEqual([
			'70px',
			'1px',
			'block'
		]);
		sheet.remove();
	});

	it('shimmers, by a layer behind what it holds', async () => {
		expect(window.matchMedia('(prefers-reduced-motion: no-preference)').matches).toBe(true);
		const { avatar, style } = await draw({ size: 40, text: 'x' });
		expect(style.backgroundColor).toBe(none);
		expect(style.overflow).toBe('hidden');
		expect(style.position).toBe('relative');
		expect(style.isolation).toBe('isolate');
		expect(style.lineHeight).toBe(style.fontSize);
		const shimmer = getComputedStyle(avatar, '::before');
		expect(shimmer.backgroundColor).toBe(gray);
		expect(shimmer.position).toBe('absolute');
		expect([shimmer.left, shimmer.width]).toEqual(['-80px', '120px']);
		expect([shimmer.top, shimmer.height]).toEqual(['0px', '40px']);
		expect(shimmer.zIndex).toBe('-1');
		expect(shimmer.maskImage).toMatch(/^linear-gradient\(75deg/);
		expect(shimmer.maskSize).toMatch(/^(66\.6\d+%|calc\(66\.6\d+%\)) 100%$/);
		expect(shimmer.animationDuration).toBe('1s');
		expect(shimmer.animationIterationCount).toBe('infinite');
	});

	it('moves its layer by one tile of its mask, from left to right', async () => {
		const { avatar } = await draw({ size: 40 });
		const [animation, ...others] = avatar.getAnimations({ subtree: true });
		expect(others).toEqual([]);
		animation.pause();
		const at = (ms: number) => {
			animation.currentTime = ms;
			return new DOMMatrix(getComputedStyle(avatar, '::before').transform).m41;
		};
		expect(at(0)).toBe(0);
		expect(at(999.99)).toBeCloseTo(80, 0);
	});

	describe('in an AvatarStack', () => {
		type StackedProps = Omit<AvatarStackProps, 'children'> & {
			avatars: Pick<AvatarProps, 'size' | 'square'>[];
			loaded?: boolean;
			held?: boolean;
		};

		// How the stack is drawn, and each avatar in it.
		const look = async (props: StackedProps) => {
			const { container } = await render(Stacked, props);
			const root = container.querySelector('[data-component="AvatarStack"]')!;
			const items = [...container.querySelector('[data-component="AvatarStack.Body"]')!.children];
			const from = root.getBoundingClientRect().left;
			return {
				height: getComputedStyle(root).height,
				minWidth: getComputedStyle(root).minWidth,
				items: items.map((item) => {
					const avatar = item.matches('span') ? item.firstElementChild! : item;
					const { width, height, borderTopLeftRadius } = getComputedStyle(avatar);
					const { opacity, visibility, zIndex, maskImage, marginLeft } = getComputedStyle(item);
					return {
						left: Math.round(avatar.getBoundingClientRect().left - from),
						size: `${Math.round(parseFloat(width))} ${Math.round(parseFloat(height))}`,
						corners: borderTopLeftRadius,
						// Only a square has a line beside it, and an Avatar in a span has its own hairline.
						line:
							props.shape === 'square' && !props.held
								? getComputedStyle(item).boxShadow
								: undefined,
						item: [opacity, visibility, zIndex, maskImage, marginLeft]
					};
				})
			};
		};

		const three = (props: object = {}) => Array.from({ length: 3 }, () => props);

		describe.each([false, true])('and held in a span: %s', (held) => {
			it.each<[string, StackedProps]>([
				['of the default size', { avatars: three() }],
				['of a size given to the stack', { size: 24, avatars: three({ size: 48 }) }],
				['of several sizes', { avatars: [{ size: 40 }, { size: 32 }, { size: 48 }] }],
				['of a size for each viewport range', { avatars: three({ size: several }) }],
				['of only a narrow size', { avatars: three({ size: { narrow: 16 } }) }],
				['in a square stack', { shape: 'square', size: 40, avatars: three() }],
				['in a square stack, alone', { shape: 'square', avatars: [{ size: 40 }] }],
				[
					'in a square stack aligned right',
					{ shape: 'square', alignRight: true, avatars: three({ size: 40 }) }
				],
				['that are square themselves', { avatars: three({ square: true, size: 40 }) }],
				['past the fifth', { avatars: [...three(), ...three()] }]
			])('is drawn as the Avatars that take its place: %s', async (_, props) => {
				for (const width of [767, 1280, 1400]) {
					await page.viewport(width, 720);
					const loading = await look({ ...props, held });
					expect(loading.items).toHaveLength(props.avatars.length);
					expect(loading).toEqual(await look({ ...props, held, loaded: true }));
				}
			});
		});

		it('takes the size and shape of the stack', async () => {
			const { items, height } = await look({ shape: 'square', size: 40, avatars: three() });
			expect(height).toBe('40px');
			expect(items.map(({ size }) => size)).toEqual(Array(3).fill('40 40'));
			expect(items.map(({ corners }) => corners)).toEqual(Array(3).fill('4px'));
			expect(items.map(({ line }) => line)).toEqual(
				Array(3).fill('rgb(255, 255, 255) 1px 0px 0px 0px')
			);
		});

		it('tells the stack its size as it comes, changes and goes', async () => {
			const { container, rerender } = await render(Stacked, { avatars: [{ size: 48 }] });
			const root = container.querySelector('[data-component="AvatarStack"]')!;
			expect(getComputedStyle(root).height).toBe('48px');
			await rerender({ avatars: [{ size: 48 }, { size: 24 }] });
			expect(getComputedStyle(root).height).toBe('24px');
			await rerender({ avatars: [{ size: 48 }, { size: 32 }] });
			expect(getComputedStyle(root).height).toBe('32px');
			await rerender({ avatars: [{ size: 48 }] });
			expect(getComputedStyle(root).height).toBe('48px');
		});
	});

	describe.runIf(server.browser === 'chromium')('for a reader who asks for', () => {
		afterEach(async () => {
			await cdp().send('Emulation.setEmulatedMedia', { media: '', features: [] });
		});

		const ask = (name: string, value: string) =>
			cdp().send('Emulation.setEmulatedMedia', { features: [{ name, value }] });

		it('less motion, is gray and still', async () => {
			await ask('prefers-reduced-motion', 'reduce');
			const { avatar, style } = await draw();
			expect(style.backgroundColor).toBe(gray);
			expect(getComputedStyle(avatar, '::before').content).toBe('none');
			expect(avatar.getAnimations({ subtree: true })).toEqual([]);
		});

		it('it on paper, is its regular size, or the default without one', async () => {
			const { style, rerender } = await draw({ size: several });
			await cdp().send('Emulation.setEmulatedMedia', { media: 'print' });
			expect([style.width, style.height]).toEqual(['32px', '32px']);
			await rerender({ size: { narrow: 16, wide: 56 } });
			expect([style.width, style.height]).toEqual(['20px', '20px']);
		});

		it('their own colors, is outlined', async () => {
			const { style } = await draw();
			expect(style.outlineStyle).toBe('none');
			await ask('forced-colors', 'active');
			expect(style.outlineStyle).toBe('solid');
			expect(style.outlineWidth).toBe('1px');
			expect(style.outlineOffset).toBe('-1px');
			// Transparent is drawn in the color of text.
			expect(style.outlineColor).toBe('rgb(0, 0, 0)');
		});
	});
});
