// @primer/react 38.50.0's own tests (packages/react/src/AvatarStack/AvatarStack.test.tsx), case by
// case, and tests of the markup, of the stylesheet, which Primer checks by screenshot, and of where
// the port departs from Primer.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { flushSync, hydrate, unmount } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/AvatarStack.server.txt?raw';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	stacks,
	withSortedAttributes,
	type StackedProps
} from '../../testing/AvatarStackMarkup.js';
import Interactive from './Interactive.test.svelte';
import Stacked from './Stacked.test.svelte';

// A picture 300 pixels each way, larger than any avatar drawn here.
const src = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"/>')}`;
const avatars = (count: number, props: object = {}) =>
	Array.from({ length: count }, () => ({ src, ...props }));

// The widths at each edge of Primer's viewport ranges: narrow below 768px, wide from 1400px.
const widths = { narrow: 767, regular: 768, lastRegular: 1399, wide: 1400 };

function partsOf(container: Element) {
	const root = container.querySelector<HTMLElement>('[data-component="AvatarStack"]');
	const body = container.querySelector<HTMLElement>('[data-component="AvatarStack.Body"]');
	if (!root || !body) throw new Error('No AvatarStack drawn');
	return { root, body, items: () => [...body.children] as HTMLElement[] };
}

async function draw(props: StackedProps) {
	const drawn = await render(Stacked, props);
	return { ...drawn, ...partsOf(drawn.container) };
}

// How far each avatar is from the side of the stack it starts at.
function offsets(root: HTMLElement, items: HTMLElement[]) {
	const from = root.getBoundingClientRect();
	return items.map((item) => {
		const box = item.getBoundingClientRect();
		return Math.round(
			root.hasAttribute('data-align-right') ? from.right - box.right : box.left - from.left
		);
	});
}

// The least a stack takes, to a tenth of a pixel: WebKit has 69.599998px where Chromium has 69.6px.
const leastWidth = (root: HTMLElement) =>
	Math.round(parseFloat(getComputedStyle(root).minWidth) * 10) / 10;

const sizeOf = (element: Element) => {
	const { width, height } = getComputedStyle(element);
	return `${width} ${height}`;
};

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

describe('AvatarStack', () => {
	it('renders with the custom className', async () => {
		const { root } = await draw({ class: 'test-class' });
		expect(root).toHaveClass('AvatarStack', 'test-class');
	});

	it('renders AvatarStack with data-component attribute', async () => {
		const { container } = await draw({ as: 'img', avatars: avatars(4) });
		expect(container.querySelector('[data-component="AvatarStack"]')).toBeInTheDocument();
	});

	it('renders AvatarStack.Body with data-component attribute', async () => {
		const { container } = await draw({ as: 'img', avatars: avatars(4) });
		expect(container.querySelector('[data-component="AvatarStack.Body"]')).toBeInTheDocument();
	});

	it.each([
		{ variant: 'cascade', count: 1, minimumWidth: '40px' },
		{ variant: 'cascade', count: 2, minimumWidth: '58px' },
		{ variant: 'cascade', count: 3, minimumWidth: '64px' },
		{ variant: 'stack', count: 1, minimumWidth: '40px' },
		{ variant: 'stack', count: 2, minimumWidth: '58px' },
		{ variant: 'stack', count: 3, minimumWidth: '76px' }
	] as const)(
		'uses the $variant layout for $count avatars',
		async ({ variant, count, minimumWidth }) => {
			const { root } = await draw({ size: 40, variant, as: 'img', avatars: avatars(count) });
			expect(getComputedStyle(root).minWidth).toBe(minimumWidth);
		}
	);

	it('respects alignRight props', async () => {
		const { root } = await draw({ alignRight: true, as: 'img', avatars: avatars(4) });
		expect(root).toHaveAttribute('data-align-right', '');
	});

	it('should have a tabindex of 0 if there are no interactive children', async () => {
		const { body } = await draw({ as: 'img', avatars: avatars(4) });
		expect(body).toHaveAttribute('tabindex', '0');
	});

	it('should not have a tabindex if there are interactive children', async () => {
		const { container } = await render(Interactive, { button: true });
		expect(container.querySelector('[tabindex="0"]')).toBeNull();
	});

	it('should not have a tabindex if disableExpand is true', async () => {
		const { container } = await draw({ disableExpand: true, as: 'img', avatars: avatars(2) });
		expect(container.querySelector('[tabindex="0"]')).toBeNull();
	});

	it('should support `style` prop on the outermost element', async () => {
		const { root } = await draw({ style: 'background-color: red', avatars: avatars(2) });
		expect(getComputedStyle(root).backgroundColor).toBe('rgb(255, 0, 0)');
	});
});

describe("AvatarStack, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(stacks)) {
		let markup = asPorted(primerMarkup[shape as keyof typeof primerMarkup]);
		if (shape === 'links') {
			// Primer doesn't read the size of an Avatar in a link, and drops the tab stop, as this does,
			// once the links are on the page.
			markup = markup.replace(/(--stackSize-\w+:)20px/g, '$140px').replace(' tabindex="0"', '');
		}
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await render(Stacked, props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(withSortedAttributes(markup));
		});
	}

	// Measured of Primer's in Chromium, for avatars of 20 pixels: the least the stack takes, and where
	// each avatar is, and where they spread to.
	it.each<[string, StackedProps, number, number[], number[]]>([
		['one', { avatars: avatars(1) }, 20, [0], [0]],
		['two', { avatars: avatars(2) }, 29, [0, 9], [0, 24]],
		['three', { avatars: avatars(3) }, 32, [0, 9, 12], [0, 24, 48]],
		['four', { avatars: avatars(4) }, 35, [0, 9, 12, 15], [0, 24, 48, 72]],
		['five', { avatars: avatars(5) }, 35, [0, 9, 12, 15, 18], [0, 24, 48, 72, 96]],
		['two, evenly', { variant: 'stack', avatars: avatars(2) }, 29, [0, 9], [0, 24]],
		['three, evenly', { variant: 'stack', avatars: avatars(3) }, 38, [0, 9, 18], [0, 24, 48]],
		[
			'five, evenly',
			{ variant: 'stack', avatars: avatars(5) },
			47,
			[0, 9, 18, 27, 36],
			[0, 24, 48, 72, 96]
		],
		[
			'four, from the right',
			{ alignRight: true, avatars: avatars(4) },
			35,
			[0, 9, 12, 15],
			[0, 24, 48, 72]
		],
		[
			'four that stay as they are',
			{ disableExpand: true, avatars: avatars(4) },
			35,
			[0, 9, 12, 15],
			[0, 9, 12, 15]
		]
	])('lays out %s as Primer does', async (_, props, minWidth, together, apart) => {
		const { root, body, items } = await draw(props);
		expect(getComputedStyle(root).minWidth).toBe(`${minWidth}px`);
		expect(root.getBoundingClientRect().height).toBe(20);
		expect(offsets(root, items())).toEqual(together);
		await userEvent.hover(body);
		await expect.poll(() => offsets(root, items())).toEqual(apart);
		await userEvent.unhover(body);
		await expect.poll(() => offsets(root, items())).toEqual(together);
	});

	it('spreads apart while it has the focus', async () => {
		const { root, body, items } = await draw({ avatars: avatars(3) });
		body.focus();
		await expect.poll(() => offsets(root, items())).toEqual([0, 24, 48]);
	});

	it('fades the avatars further back, and hides the sixth and on until it spreads', async () => {
		const { body, items } = await draw({ avatars: avatars(7) });
		const drawn = () =>
			items().map((item) => {
				const { opacity, visibility, zIndex } = getComputedStyle(item);
				return `${visibility === 'visible' ? Math.round(+opacity * 100) : 'hidden'} ${zIndex}`;
			});
		expect(drawn()).toEqual([
			'100 5',
			'100 4',
			'70 3',
			'55 2',
			'40 1',
			'hidden auto',
			'hidden auto'
		]);
		body.focus();
		await expect
			.poll(drawn)
			.toEqual(['100 5', '100 4', '100 3', '100 2', '100 1', '100 auto', '100 auto']);
	});

	it('cuts each circle clear of the one before it, and draws a line beside each square', async () => {
		const circles = await draw({ avatars: avatars(2) });
		expect(circles.items().map((item) => getComputedStyle(item).maskImage)).toEqual([
			'none',
			expect.stringMatching(/^radial-gradient\(.*linear-gradient\(/)
		]);
		const squares = await draw({ shape: 'square', avatars: avatars(2) });
		const right = await draw({ shape: 'square', alignRight: true, avatars: avatars(1) });
		const line = (item: Element) => getComputedStyle(item).boxShadow;
		expect(squares.items().map((item) => getComputedStyle(item).maskImage)).toEqual([
			'none',
			'none'
		]);
		expect(squares.items().map(line)).toEqual(Array(2).fill('rgb(255, 255, 255) 1px 0px 0px 0px'));
		expect(right.items().map(line)).toEqual(['rgb(255, 255, 255) -1px 0px 0px 0px']);
	});

	it.each<[string, StackedProps, number[]]>([
		[
			'its own',
			{ size: { narrow: 16, regular: 32, wide: 48 }, avatars: avatars(2) },
			[16, 32, 32, 48]
		],
		[
			'its own without a wide one',
			{ size: { narrow: 16, regular: 32 }, avatars: avatars(2) },
			[16, 32, 32, 32]
		],
		[
			'its own without a regular one',
			{ size: { narrow: 16, wide: 48 }, avatars: avatars(2) },
			[16, 20, 20, 48]
		],
		[
			'the smallest in it',
			{
				avatars: [
					{ src, size: 40 },
					{ src, size: { narrow: 16, regular: 32, wide: 48 } }
				]
			},
			[16, 32, 32, 40]
		],
		[
			'the ones in it without a wide one',
			{ avatars: avatars(2, { size: { narrow: 16, regular: 32 } }) },
			[16, 32, 32, 32]
		],
		[
			'the ones in links in it',
			{ as: 'link', avatars: avatars(2, { size: { narrow: 16, regular: 32, wide: 48 } }) },
			[16, 32, 32, 48]
		]
	])('takes the size for each viewport range: %s', async (_, props, expected) => {
		const { root, items } = await draw(props);
		for (const [index, width] of Object.values(widths).entries()) {
			await page.viewport(width, 720);
			const size = `${expected[index]}px`;
			expect(getComputedStyle(root).height).toBe(size);
			expect(items().map(sizeOf)).toEqual(Array(2).fill(`${size} ${size}`));
		}
	});

	it('follows the avatars in it as they come, change and go', async () => {
		const { root, items, rerender } = await draw({ avatars: avatars(2, { size: 48 }) });
		expect(leastWidth(root)).toBe(69.6);
		await rerender({ avatars: [...avatars(2, { size: 48 }), { src, size: 40 }] });
		expect(leastWidth(root)).toBe(64);
		await rerender({ avatars: [...avatars(2, { size: 48 }), { src, size: 32 }] });
		expect(leastWidth(root)).toBe(51.2);
		await rerender({ avatars: avatars(1, { size: 48 }) });
		expect(leastWidth(root)).toBe(48);
		await rerender({ avatars: [] });
		expect(leastWidth(root)).toBe(20);
		await rerender({ avatars: avatars(1), size: 64, shape: 'square' });
		expect(items().map(sizeOf)).toEqual(['64px 64px']);
		expect(items()[0]).toHaveAttribute('data-square');
		await rerender({ avatars: avatars(1), size: 64, shape: 'circle' });
		expect(items()[0]).not.toHaveAttribute('data-square');
	});

	it.each<[string, StackedProps]>([
		['of the default size', { avatars: avatars(3) }],
		['of a size given to the stack', { size: 48, avatars: avatars(3) }],
		['of a size given to them', { avatars: avatars(3, { size: 48 }) }],
		['of several sizes', { avatars: [48, 32, 64].map((size) => ({ src, size })) }],
		[
			'of a size for each viewport range',
			{ avatars: avatars(3, { size: { narrow: 16, regular: 48 } }) }
		],
		['that are square', { shape: 'square', size: 48, avatars: avatars(3, { size: 48 }) }]
	])('draws avatars in links as it draws them on their own: %s', async (_, props) => {
		const look = async (as?: 'link') => {
			const { root, container, items } = await draw({ ...props, as });
			const pictures = [...container.querySelectorAll('img')];
			return {
				minWidth: getComputedStyle(root).minWidth,
				offsets: offsets(root, items()),
				pictures: pictures.map((picture) => [
					Math.round(parseFloat(getComputedStyle(picture).width)),
					Math.round(parseFloat(getComputedStyle(picture).height)),
					getComputedStyle(picture).borderTopLeftRadius
				])
			};
		};
		expect(await look('link')).toEqual(await look());
	});

	it('takes the focus until something in it can', async () => {
		const { container, rerender } = await render(Interactive, { button: false });
		const { body } = partsOf(container);
		expect(body).toHaveAttribute('tabindex', '0');
		await rerender({ button: true });
		await expect.poll(() => body.hasAttribute('tabindex')).toBe(false);
		await rerender({ button: false });
		await expect.poll(() => body.getAttribute('tabindex')).toBe('0');
	});

	it("takes up its avatars' own sizes as it hydrates", () => {
		const warn = vi.spyOn(console, 'warn');
		const target = document.createElement('div');
		target.innerHTML = serverMarkup;
		document.body.append(target);
		const { root, body, items } = partsOf(target);
		const drawnOnServer = items();
		expect(getComputedStyle(root).height).toBe('20px');

		const app = hydrate(Stacked, {
			target,
			props: { ...stacks.childSizes, as: 'link' }
		});
		flushSync();

		expect(warn).not.toHaveBeenCalled();
		expect(getComputedStyle(root).height).toBe('32px');
		expect(items()).toEqual(drawnOnServer);
		expect(body).not.toHaveAttribute('tabindex');
		void unmount(app);
		target.remove();
		warn.mockRestore();
	});
});
