// @primer/octicons-react 19.43.1's own tests (lib/octicons_react/src/__tests__/octicon.tsx and
// aliases.tsx), case by case.
// Where Primer's have a style attribute, these have data-vertical-align and the stylesheet's
// alignment, and Svelte's scoping class joins the icon's classes (Octicon.svelte says why).
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	AlertIcon,
	BookmarkFillIcon,
	BookmarkFilledIcon,
	GitPullRequestUnlistedIcon,
	PlayIcon,
	RepoDeleteIcon,
	RepoDeletedIcon,
	TriangleCircleIcon,
	TriangleFillIcon,
	TriangleIcon,
	type Icon,
	type IconProps
} from './index.js';

// An icon's classes, less the one Svelte scopes its stylesheet with.
function classes(svg: Element) {
	return Array.from(svg.classList).filter((name) => !name.startsWith('svelte-'));
}

async function draw(icon: Icon, props: IconProps = {}) {
	const { container } = await render(icon, props);
	const svg = container.querySelector('svg');
	if (!svg) throw new Error('No <svg> drawn');
	return svg;
}

describe('An icon component', () => {
	it("draws what Primer's snapshot has", async () => {
		const svg = await draw(AlertIcon);
		const attributes = Object.fromEntries(Array.from(svg.attributes, (a) => [a.name, a.value]));
		expect({ ...attributes, class: classes(svg).join(' ') }).toEqual({
			'aria-hidden': 'true',
			class: 'octicon octicon-alert',
			'data-component': 'Octicon',
			'data-vertical-align': 'text-bottom',
			display: 'inline-block',
			fill: 'currentColor',
			focusable: 'false',
			height: '16',
			overflow: 'visible',
			viewBox: '0 0 16 16',
			width: '16'
		});
		expect(svg).toHaveStyle({ verticalAlign: 'text-bottom' });
		expect(Array.from(svg.children, (child) => child.outerHTML)).toEqual([
			'<path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"></path>'
		]);
	});

	it('defaults to `aria-hidden="true"` if no label is present', async () => {
		expect(await draw(AlertIcon)).toHaveAttribute('aria-hidden', 'true');
	});

	it('respects `aria-hidden="false"` if no label is present', async () => {
		expect(await draw(AlertIcon, { 'aria-hidden': 'false' })).toHaveAttribute(
			'aria-hidden',
			'false'
		);
	});

	it('respects `aria-hidden="true"` if a label is present', async () => {
		const svg = await draw(AlertIcon, { 'aria-hidden': 'true', 'aria-label': 'Alert' });
		expect(svg).toHaveAttribute('aria-hidden', 'true');
	});

	it('has `data-component="Octicon"` attribute', async () => {
		expect(await draw(AlertIcon)).toHaveAttribute('data-component', 'Octicon');
	});

	it('allows data-component to be overridden', async () => {
		const svg = await draw(AlertIcon, { 'data-component': 'CustomComponent' });
		expect(svg).toHaveAttribute('data-component', 'CustomComponent');
	});

	it('sets `role="img"` if `aria-label` is provided', async () => {
		await render(AlertIcon, { 'aria-label': 'Alert' });
		await expect.element(page.getByLabelText('Alert')).toHaveAttribute('role', 'img');
	});

	describe('labelled by another element', () => {
		const label = document.createElement('span');
		afterEach(() => label.remove());

		it('sets `role="img"` if `aria-labelledby` is provided', async () => {
			label.id = 'label';
			label.textContent = 'Alert';
			document.body.append(label);
			await render(AlertIcon, { 'aria-labelledby': 'label' });
			await expect.element(page.getByLabelText('Alert')).toHaveAttribute('role', 'img');
		});
	});

	it('sets aria-hidden="false" if ariaLabel prop is present', async () => {
		const svg = await draw(AlertIcon, { 'aria-label': 'icon' });
		expect(svg).not.toHaveAttribute('aria-hidden');
		expect(svg).toHaveAttribute('aria-label', 'icon');
	});

	it('set the focusable prop to false if tabIndex prop is not present', async () => {
		expect(await draw(AlertIcon)).toHaveAttribute('focusable', 'false');
	});

	it('sets focusable prop to true if tabIndex prop is present and greater than 0', async () => {
		const svg = await draw(AlertIcon, { 'aria-label': 'icon', tabindex: 0 });
		expect(svg).toHaveAttribute('tabindex', '0');
		expect(svg).toHaveAttribute('focusable', 'true');
	});

	it('sets focusable prop to false if tabIndex prop is -1', async () => {
		const svg = await draw(AlertIcon, { 'aria-label': 'icon', tabindex: -1 });
		expect(svg).toHaveAttribute('tabindex', '-1');
		expect(svg).toHaveAttribute('focusable', 'false');
	});

	it('respects the class prop', async () => {
		expect(classes(await draw(AlertIcon, { class: 'foo' }))).toEqual([
			'octicon',
			'octicon-alert',
			'foo'
		]);
	});

	it('respects the fill prop', async () => {
		expect(await draw(AlertIcon, { fill: '#f00' })).toHaveAttribute('fill', '#f00');
	});

	it.each([
		['middle', 'middle'],
		['text-bottom', 'text-bottom'],
		['text-top', 'text-top'],
		['top', 'top'],
		['unset', 'baseline']
	] as const)('respects verticalAlign="%s"', async (verticalAlign, computed) => {
		expect(await draw(AlertIcon, { verticalAlign })).toHaveStyle({ verticalAlign: computed });
	});

	it('sets no style attribute, which a Content Security Policy may refuse', async () => {
		expect(await draw(AlertIcon, { verticalAlign: 'middle' })).not.toHaveAttribute('style');
	});

	it('passes on a style it is given', async () => {
		expect(await draw(AlertIcon, { style: 'color: red' })).toHaveStyle({ color: 'rgb(255, 0, 0)' });
	});

	it('supports additional props on the outermost element', async () => {
		expect(await draw(AlertIcon, { 'data-testid': 'icon' })).toHaveAttribute('data-testid', 'icon');
	});

	describe('size props', () => {
		it.each([
			['small', 16],
			['medium', 32],
			['large', 64],
			[128, 128]
		] as const)('respects size=%s', async (size, pixels) => {
			const svg = await draw(AlertIcon, { size });
			expect(svg).toHaveAttribute('width', String(pixels));
			expect(svg).toHaveAttribute('height', String(pixels));
		});

		it('chooses the correct SVG given a size <24', async () => {
			const svg = await draw(AlertIcon, { size: 20 });
			expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
			expect(svg).toHaveAttribute('width', '20');
			expect(svg).toHaveAttribute('height', '20');
		});

		it('chooses the correct SVG given a size >=24', async () => {
			const svg = await draw(AlertIcon, { size: 24 });
			expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
			expect(svg).toHaveAttribute('width', '24');
			expect(svg).toHaveAttribute('height', '24');
		});
	});
});

describe('aliases', () => {
	it.each([
		{
			name: 'bookmark-filled',
			Alias: BookmarkFilledIcon,
			Canonical: BookmarkFillIcon,
			has24: false
		},
		{ name: 'repo-deleted', Alias: RepoDeletedIcon, Canonical: RepoDeleteIcon, has24: false },
		{ name: 'play', Alias: PlayIcon, Canonical: TriangleCircleIcon, has24: true }
	])(
		'$name preserves rendering, attributes, and refs',
		async ({ name, Alias, Canonical, has24 }) => {
			for (const size of [undefined, 16, 20, 24, 32, 64]) {
				const naturalHeight = has24 && size !== undefined && size >= 24 ? 24 : 16;
				// Svelte binds `ref` back into props passed to mount only when they are $state.
				const props: IconProps = $state({
					size,
					class: 'custom',
					'aria-label': 'Example',
					ref: null
				});
				const alias = await render(Alias, props);
				const actual = alias.container.querySelector('svg');
				const expected = await draw(Canonical, { size: naturalHeight });
				expect(props.ref).toBe(actual);
				expect(actual).toHaveClass(`octicon-${name}`, 'custom');
				expect(actual).toHaveAttribute('viewBox', `0 0 ${naturalHeight} ${naturalHeight}`);
				expect(actual).toHaveAttribute('height', String(size ?? 16));
				expect(actual).toHaveAttribute('role', 'img');
				expect(actual).toHaveAttribute('aria-label', 'Example');
				const paths = (svg: Element | null) => Array.from(svg?.children ?? [], (c) => c.outerHTML);
				expect(paths(actual)).toEqual(paths(expected));
				await alias.unmount();
			}
		}
	);

	it.each([
		{ name: 'triangle', Icon: TriangleIcon },
		{ name: 'triangle-circle', Icon: TriangleCircleIcon },
		{ name: 'triangle-fill', Icon: TriangleFillIcon },
		{ name: 'bookmark-fill', Icon: BookmarkFillIcon },
		{ name: 'repo-delete', Icon: RepoDeleteIcon }
	])('$name exposes the correct natural drawing at each size', async ({ name, Icon }) => {
		for (const size of [16, 24]) {
			const { container, unmount } = await render(Icon, { size });
			expect(container.querySelector('svg')).toHaveClass(`octicon-${name}`);
			expect(container.querySelector('svg')).toHaveAttribute('viewBox', `0 0 ${size} ${size}`);
			await unmount();
		}
	});

	it('scales the single-size unlisted icon without inventing a second drawing', async () => {
		const svg = await draw(GitPullRequestUnlistedIcon, { size: 24 });
		expect(svg).toHaveAttribute('height', '24');
		expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
	});
});
