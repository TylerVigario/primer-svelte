// @primer/react 38.50.0's own tests (packages/react/src/StateLabel/__tests__/StateLabel.test.tsx),
// case by case, with its snapshots as the markup in StateLabelMarkup.ts, and tests of the stylesheet,
// which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	stateLabels,
	withSortedAttributes
} from '../../testing/StateLabelMarkup.js';
import StateLabelText from './StateLabelText.test.svelte';
import type { StateLabelProps } from './types.js';

async function draw(props: StateLabelProps & { text?: string }) {
	const drawn = await render(StateLabelText, props);
	const label = drawn.container.firstElementChild;
	if (!(label instanceof HTMLElement)) throw new Error('No StateLabel drawn');
	return { ...drawn, label, icon: label.querySelector('svg') };
}

// What a value computes to here, for one property.
function computed(property: string, value: string) {
	const probe = document.createElement('span');
	probe.style.setProperty(property, value);
	document.body.append(probe);
	const style = getComputedStyle(probe).getPropertyValue(property);
	probe.remove();
	return style;
}

// A page's own rule, which a StateLabel's rules are weighed against.
function pageStyle(css: string) {
	const style = document.createElement('style');
	style.id = 'page-style';
	style.textContent = css;
	document.head.append(style);
}

// Where the label's icon and its text are, to the nearest tenth of a pixel.
function places(label: HTMLElement, icon: SVGSVGElement | null) {
	if (!icon) throw new Error('No icon drawn');
	const range = document.createRange();
	range.selectNode([...label.childNodes].find((node) => node.textContent === 'Open')!);
	const tenths = (value: number) => Math.round(value * 10) / 10;
	const [outer, drawn, text] = [label, icon, range].map((part) => part.getBoundingClientRect());
	return {
		left: tenths(Math.min(drawn.left, text.left) - outer.left),
		between: tenths(Math.max(drawn.left, text.left) - Math.min(drawn.right, text.right)),
		right: tenths(outer.right - Math.max(drawn.right, text.right)),
		iconFirst: drawn.left < text.left
	};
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
	document.documentElement.removeAttribute('dir');
	document.getElementById('page-style')?.remove();
});

describe('StateLabel', () => {
	it('renders with the custom className', async () => {
		const { label } = await draw({ status: 'issueOpened', class: 'test-class' });
		expect(label).toHaveClass('StateLabel', 'test-class');
	});

	it('renders data-component attribute', async () => {
		const { label } = await draw({ status: 'issueOpened' });
		expect(label).toHaveAttribute('data-component', 'StateLabel');
	});

	// Primer's snapshots: respects the status, size and deprecated variant props, prefers size over
	// variant, and renders children.
	for (const [shape, props] of Object.entries(stateLabels)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await draw(props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it.each([
		['issueOpened', 'Issue', 'Open'],
		['pullMerged', 'Pull request', 'Merged'],
		['alertFixed', 'Alert', 'Fixed'],
		['alertClosed', 'Alert', 'Closed']
	] as const)('adds label to icon: %s', async (status, name, text) => {
		await draw({ status, text });
		await expect.element(page.getByRole('img', { name, exact: true })).toBeInTheDocument();
		await expect.element(page.getByText(text)).toBeInTheDocument();
	});

	it.each([
		['open', 'Open'],
		['closed', 'Closed']
	] as const)('renders %s status without an icon', async (status, text) => {
		const { icon } = await draw({ status, text });
		expect(icon).toBeNull();
		await expect.element(page.getByText(text)).toBeInTheDocument();
	});
});

describe("StateLabel, beyond Primer's tests", () => {
	// Primer's names the icon of archived, so that "Archived" is read twice.
	it.each([
		['archived', 'Archived'],
		['unavailable', 'Unavailable']
	] as const)(
		'leaves %s to its text, and its icon out of sight of screen readers',
		async (status, text) => {
			const { icon } = await draw({ status, text });
			expect(icon).toBeVisible();
			await expect.element(page.getByRole('img')).not.toBeInTheDocument();
			await expect.element(page.getByLabelText(text)).not.toBeInTheDocument();
			await expect.element(page.getByText(text)).toBeInTheDocument();
		}
	);

	it('follows its status, size and text as they change', async () => {
		const { label, container, rerender } = await draw({ status: 'issueOpened', text: 'Open' });
		await rerender({ status: 'pullMerged', size: 'small', text: 'Merged' });
		expect(container.firstElementChild).toBe(label);
		expect(label).toHaveAttribute('data-status', 'pullMerged');
		expect(label).toHaveAttribute('data-size', 'small');
		expect(label.textContent.trim()).toBe('Merged');
		const icon = label.querySelector('svg');
		expect(icon).toHaveClass('octicon-git-merge');
		expect(icon).toHaveAttribute('aria-label', 'Pull request');
		expect(icon).toHaveAttribute('data-size-small', '');
		await rerender({ status: 'closed', text: 'Closed' });
		expect(label.querySelector('svg')).toBeNull();
		await rerender({ status: 'issueClosed', size: undefined });
		expect(label.querySelectorAll('svg')).toHaveLength(1);
		expect(label.querySelector('svg')).toHaveClass('octicon-issue-closed');
		expect(label.querySelector('svg')).not.toHaveAttribute('data-size-small');
		expect(label).toHaveAttribute('data-size', 'medium');
	});

	it.each([
		['issueOpened', 'open'],
		['pullOpened', 'open'],
		['issueClosed', 'done'],
		['issueClosedNotPlanned', 'neutral'],
		['pullClosed', 'closed'],
		['pullMerged', 'done'],
		['draft', 'draft'],
		['issueDraft', 'draft'],
		['pullQueued', 'attention'],
		['unavailable', 'neutral'],
		['alertOpened', 'open'],
		['alertFixed', 'done'],
		['alertDismissed', 'draft'],
		['alertClosed', 'closed'],
		['open', 'open'],
		['closed', 'done'],
		['archived', 'neutral']
	] as const)('colors %s as %s', async (status, color) => {
		// Distinct colours, as Primer's own tokens give some of these the same one.
		pageStyle(
			['open', 'closed', 'done', 'neutral', 'draft', 'attention']
				.map(
					(name, i) =>
						`--bgColor-${name}-emphasis: rgb(${i + 1} 0 0); --borderColor-${name}-emphasis: rgb(0 ${i + 1} 0);`
				)
				.join(' ')
				.replace(/^/, '.colors { ')
				.concat(' }')
		);
		const { label } = await draw({ status, text: 'State', class: 'colors' });
		const style = getComputedStyle(label);
		const number = ['open', 'closed', 'done', 'neutral', 'draft', 'attention'].indexOf(color) + 1;
		expect(style.backgroundColor).toBe(`rgb(${number}, 0, 0)`);
		expect(style.boxShadow).toBe(`rgb(0, ${number}, 0) 0px 0px 0px 1px inset`);
		expect(style.color).toBe(computed('color', 'var(--fgColor-onEmphasis)'));
	});

	it("draws its colors from Primer's tokens", async () => {
		const { label } = await draw({ status: 'issueOpened', text: 'Open' });
		const style = getComputedStyle(label);
		const background = computed('background-color', 'var(--bgColor-open-emphasis)');
		expect(background).not.toBe('rgba(0, 0, 0, 0)');
		expect(style.backgroundColor).toBe(background);
		expect(style.boxShadow).toBe(
			computed('box-shadow', 'var(--boxShadow-thin) var(--borderColor-open-emphasis)')
		);
	});

	it.each([
		['medium', '8px 12px', '14px', 16],
		['small', '4px 8px', '12px', 12]
	] as const)('is %s: %s of padding, %s type', async (size, padding, fontSize, iconWidth) => {
		const { label, icon } = await draw({ status: 'issueOpened', size, text: 'Open' });
		const style = getComputedStyle(label);
		expect(style.display).toBe('inline-flex');
		expect(style.alignItems).toBe('center');
		expect(style.padding).toBe(padding);
		expect(style.fontSize).toBe(fontSize);
		expect(style.fontWeight).toBe('600');
		expect(style.lineHeight).toBe('16px');
		expect(style.borderTopLeftRadius).toBe(
			computed('border-top-left-radius', 'var(--borderRadius-full)')
		);
		expect(icon!.getBoundingClientRect().width).toBe(iconWidth);
		expect(icon!.getBoundingClientRect().height).toBe(16);
	});

	// Primer's space is always on the icon's right, so in right-to-left text it is outside.
	it.each([
		['ltr', true],
		['rtl', false]
	] as const)('puts the space between its icon and its text, in %s', async (dir, iconFirst) => {
		document.documentElement.dir = dir;
		const { label, icon } = await draw({ status: 'issueOpened', text: 'Open' });
		expect(places(label, icon)).toEqual({ left: 12, between: 4, right: 12, iconFirst });
	});

	it("gives way to a page's own class, as Primer's does", async () => {
		pageStyle('.mine.mine.mine { padding: 1px; background-color: rgb(1 2 3); }');
		const { label } = await draw({ status: 'issueOpened', class: 'mine', text: 'Open' });
		expect(getComputedStyle(label).padding).toBe('1px');
		expect(getComputedStyle(label).backgroundColor).toBe('rgb(1, 2, 3)');
	});
});
