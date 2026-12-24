// @primer/react 38.50.0's own tests (packages/react/src/Radio/Radio.test.tsx), case by case, and
// tests of the keyboard and of the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Radio from './Radio.svelte';
import Radios from './Radios.test.svelte';
import type { RadioGroupContext } from '../RadioGroup/RadioGroupContext.js';
import type { RadioProps } from './types.js';

const defaultProps = { name: 'mock', value: 'mock value' };

async function draw(props: Partial<RadioProps> = {}) {
	const { container } = await render(Radio, { ...defaultProps, ...props });
	const radio = container.querySelector('input');
	if (!(radio instanceof HTMLInputElement)) throw new Error('No Radio drawn');
	return radio;
}

// What a colour or size token computes to here, read from an element that uses it.
function token(name: string, property: 'color' | 'width' = 'color') {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('div');
	probe.style.setProperty(property, `var(${name})`);
	document.body.append(probe);
	const value = getComputedStyle(probe).getPropertyValue(property);
	probe.remove();
	return value;
}

// The declarations of each rule under @media (forced-colors: active) in a rule for the class.
function forcedColorsRules(className: string) {
	const found: CSSStyleDeclaration[] = [];
	const walk = (rules: CSSRuleList, inClass: boolean) => {
		for (const rule of rules) {
			if (rule instanceof CSSStyleRule) {
				walk(rule.cssRules, inClass || rule.selectorText.includes(`.${className}.`));
			} else if (rule instanceof CSSMediaRule && rule.conditionText === '(forced-colors: active)') {
				if (inClass)
					for (const inner of rule.cssRules)
						if ('style' in inner) found.push((inner as CSSStyleRule).style);
			} else if (rule instanceof CSSGroupingRule) {
				walk(rule.cssRules, inClass);
			}
		}
	};
	for (const sheet of document.styleSheets) walk(sheet.cssRules, false);
	return found;
}

beforeEach(() => {
	vi.resetAllMocks();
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

describe('Radio', () => {
	it('renders with the custom className', async () => {
		const radio = await draw({ class: 'test-class-name' });
		expect(radio).toHaveClass('test-class-name');
		expect(radio).toHaveClass('Radio');
	});

	it('renders a valid radio input', async () => {
		await draw();
		await expect.element(page.getByRole('radio')).toBeInTheDocument();
	});

	it('renders data-component attribute', async () => {
		await draw();
		await expect.element(page.getByRole('radio')).toHaveAttribute('data-component', 'Radio');
	});

	it('keeps its data-component when given another', async () => {
		await draw({ 'data-component': 'Other' });
		await expect.element(page.getByRole('radio')).toHaveAttribute('data-component', 'Radio');
	});

	it('renders an unchecked radio by default', async () => {
		await draw();
		await expect.element(page.getByRole('radio')).not.toBeChecked();
	});

	it('accepts and applies value and name attributes', async () => {
		await draw();
		const radio = page.getByRole('radio');
		await expect.element(radio).toHaveAttribute('name', defaultProps.name);
		await expect.element(radio).toHaveAttribute('value', defaultProps.value);
	});

	it('renders an active radio when checked attribute is passed', async () => {
		await draw({ checked: true, onchange: vi.fn() });
		await expect.element(page.getByRole('radio')).toBeChecked();
	});

	it('accepts a change handler that can alter a single radio state', async () => {
		const handleChange = vi.fn();
		await draw({ onchange: handleChange });
		const radio = page.getByRole('radio');
		await expect.element(radio).not.toBeChecked();

		await userEvent.click(radio);
		expect(handleChange).toHaveBeenCalled();
		await expect.element(radio).toBeChecked();
	});

	it('renders correct behavior for multiple radio buttons in a group', async () => {
		const handleChange = vi.fn();
		await render(Radios, {
			radios: [
				{ ...defaultProps, value: 'radio-one', 'aria-label': 'Radio one', onchange: handleChange },
				{ ...defaultProps, value: 'radio-two', 'aria-label': 'Radio two', onchange: handleChange }
			]
		});
		const radioOne = page.getByRole('radio', { name: 'Radio one' });
		const radioTwo = page.getByRole('radio', { name: 'Radio two' });

		await expect.element(radioOne).not.toBeChecked();
		await expect.element(radioTwo).not.toBeChecked();

		await userEvent.click(radioOne);
		await expect.element(radioOne).toBeChecked();
		await expect.element(radioTwo).not.toBeChecked();

		await userEvent.click(radioTwo);
		await expect.element(radioOne).not.toBeChecked();
		await expect.element(radioTwo).toBeChecked();
	});

	it('renders an inactive radio state correctly', async () => {
		const handleChange = vi.fn();
		const { rerender } = await render(Radio, {
			...defaultProps,
			disabled: true,
			onchange: handleChange
		});
		const radio = page.getByRole('radio');

		await expect.element(radio).toBeDisabled();
		await expect.element(radio).not.toBeChecked();

		await userEvent.click(radio, { force: true });
		await expect.element(radio).toBeDisabled();
		await expect.element(radio).not.toBeChecked();

		// remove disabled attribute and retest
		await rerender({ disabled: undefined });
		await expect.element(radio).toBeEnabled();
	});

	it('renders an uncontrolled component correctly', async () => {
		await draw({ defaultChecked: true });
		await expect.element(page.getByRole('radio')).toBeChecked();
	});

	it('renders an aria-checked attribute correctly', async () => {
		const handleChange = vi.fn();
		const { rerender } = await render(Radio, {
			...defaultProps,
			checked: false,
			onchange: handleChange
		});
		const radio = page.getByRole('radio');
		await expect.element(radio).toHaveAttribute('aria-checked', 'false');

		await rerender({ checked: true });
		await expect.element(radio).toHaveAttribute('aria-checked', 'true');
	});
});

describe('Radio, its name', () => {
	const message =
		'A radio input must have a `name` attribute. Pass `name` as a prop directly to each Radio, or nest them in a `RadioGroup` component with a `name` prop';

	it('warns when it has none', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await render(Radio, { value: 'one' });
		expect(warn).toHaveBeenCalledExactlyOnceWith(message);
		warn.mockRestore();
	});

	it("doesn't warn when it is hidden from screen readers, and the input isn't hidden", async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const radio = await draw({ name: undefined, 'aria-hidden': true });
		expect(warn).not.toHaveBeenCalled();
		warn.mockRestore();
		// As in Primer, aria-hidden only quiets the warning.
		expect(radio).not.toHaveAttribute('aria-hidden');
	});

	it("takes its group's name, and its own over it", async () => {
		await render(Radios, {
			group: { name: 'fruit' },
			radios: [
				{ value: 'apple', 'aria-label': 'Apple' },
				{ value: 'pear', name: 'own', 'aria-label': 'Pear' }
			]
		});
		await expect
			.element(page.getByRole('radio', { name: 'Apple' }))
			.toHaveAttribute('name', 'fruit');
		await expect.element(page.getByRole('radio', { name: 'Pear' })).toHaveAttribute('name', 'own');
	});
});

// As Primer's does in Chromium 160 under React 19.3.1.
describe('Radio, given no checked', () => {
	const named = { name: 'kept' };
	const other = { ...named, value: 'two', 'aria-label': 'Two' };
	const radio = (name: string) => page.getByRole('radio', { name });

	// What the first radio is given, before and after, and which radio is clicked between.
	const kept: [string, Partial<RadioProps>, Partial<RadioProps>, string | undefined, string][] = [
		['on the radio clicked', {}, {}, 'One', 'One'],
		['on its defaultChecked', { defaultChecked: true }, { defaultChecked: true }, undefined, 'One'],
		[
			'on the radio clicked, beside a defaultChecked',
			{ defaultChecked: true },
			{ defaultChecked: true },
			'Two',
			'Two'
		],
		[
			'as its checked prop had it, once the app takes the prop away',
			{ checked: true },
			{},
			undefined,
			'One'
		]
	];

	for (const [stays, before, after, clicked, checked] of kept) {
		it(`stays ${stays} when its other props change`, async () => {
			const one = { ...named, value: 'one', 'aria-label': 'One' };
			const { rerender } = await render(Radios, { radios: [{ ...one, ...before }, other] });
			if (clicked) await userEvent.click(radio(clicked));
			for (const title of ['Changed', 'Changed again']) {
				await rerender({ radios: [{ ...one, ...after, title }, other] });
				await expect.element(radio('One')).toHaveAttribute('title', title);
				await expect.element(radio('One')).toHaveProperty('checked', checked === 'One');
				await expect.element(radio('Two')).toHaveProperty('checked', checked === 'Two');
			}
		});
	}
});

describe('Radio, in a group', () => {
	it("calls the group's change handler, then its own", async () => {
		const calls: string[] = [];
		const group: RadioGroupContext = {
			name: 'fruit',
			onchange: (event) => calls.push(`group ${event.currentTarget.value}`)
		};
		const apple: RadioProps = {
			value: 'apple',
			'aria-label': 'Apple',
			onchange: (event) => calls.push(`own ${event.currentTarget.value}`)
		};
		await render(Radios, { group, radios: [apple] });
		await userEvent.click(page.getByRole('radio', { name: 'Apple' }));
		expect(calls).toEqual(['group apple', 'own apple']);
	});
});

describe('Radio, by keyboard', () => {
	async function drawGroup(onchange: RadioProps['onchange']) {
		await render(Radios, {
			radios: ['One', 'Two', 'Three'].map((label) => ({
				name: 'count',
				value: label.toLowerCase(),
				'aria-label': label,
				onchange
			}))
		});
		return ['One', 'Two', 'Three'].map((name) => page.getByRole('radio', { name }));
	}

	it('checks the next radio with the arrow key, and tells its change handler', async () => {
		const handleChange = vi.fn();
		const [one, two] = await drawGroup(handleChange);
		await userEvent.click(one);
		handleChange.mockClear();

		await userEvent.keyboard('{ArrowDown}');
		await expect.element(two).toHaveFocus();
		await expect.element(two).toBeChecked();
		await expect.element(one).not.toBeChecked();
		expect(handleChange).toHaveBeenCalledOnce();
	});

	it('checks a radio reached by Tab with the space bar', async () => {
		const handleChange = vi.fn();
		const [one] = await drawGroup(handleChange);
		await userEvent.tab();
		await expect.element(one).toHaveFocus();
		await expect.element(one).not.toBeChecked();

		await userEvent.keyboard(' ');
		await expect.element(one).toBeChecked();
		expect(handleChange).toHaveBeenCalledOnce();
	});
});

describe('Radio, its look', () => {
	it('is a 16px circle with a thin border, drawn by its own rules', async () => {
		const radio = await draw();
		const style = getComputedStyle(radio);
		expect(style.appearance).toBe('none');
		expect(style.display).toBe('grid');
		expect(style.position).toBe('relative');
		expect(style.width).toBe('16px');
		expect(style.height).toBe('16px');
		expect(style.margin).toBe('2px 0px 0px');
		expect(style.cursor).toBe('pointer');
		expect(style.backgroundColor).toBe(token('--bgColor-default'));
		expect(style.borderStyle).toBe('solid');
		expect(style.borderWidth).toBe(token('--borderWidth-thin', 'width'));
		expect(style.borderColor).toBe(token('--control-borderColor-emphasis'));
		expect(style.borderRadius).toBe(token('--borderRadius-full', 'width'));
	});

	it('eases its border colour as it changes, and not its background', async () => {
		const style = getComputedStyle(await draw());
		expect(style.transitionProperty).toBe('background-color, border-color');
		expect(style.transitionDuration).toBe('0s, 0.08s');
		expect(style.transitionTimingFunction).toBe('ease, cubic-bezier(0.33, 1, 0.68, 1)');
	});

	it('has a thick border in the checked colour when checked', async () => {
		const style = getComputedStyle(await draw({ checked: true }));
		expect(style.backgroundColor).toBe(token('--control-checked-fgColor-rest'));
		expect(style.borderColor).toBe(token('--control-checked-bgColor-rest'));
		expect(style.borderWidth).toBe(token('--borderWidth-thicker', 'width'));
	});

	it('is greyed out when disabled', async () => {
		const style = getComputedStyle(await draw({ disabled: true }));
		expect(style.backgroundColor).toBe(token('--control-bgColor-disabled'));
		expect(style.borderColor).toBe(token('--control-borderColor-disabled'));
	});

	it('is greyed out and refuses the pointer when checked and disabled', async () => {
		const style = getComputedStyle(await draw({ checked: true, disabled: true }));
		expect(style.backgroundColor).toBe(token('--control-checked-fgColor-disabled'));
		expect(style.borderColor).toBe(token('--control-checked-bgColor-disabled'));
		expect(style.cursor).toBe('not-allowed');
	});

	it('shows the focus ring outside it after a Tab', async () => {
		const radio = await draw();
		await userEvent.tab();
		await expect.element(radio).toHaveFocus();
		const style = getComputedStyle(radio);
		expect(style.outlineStyle).toBe('solid');
		expect(style.outlineWidth).toBe('2px');
		expect(style.outlineColor).toBe(token('--focus-outlineColor'));
		expect(style.outlineOffset).toBe('2px');
		expect(style.boxShadow).toBe('none');
	});

	it('shows no focus ring after a click', async () => {
		const radio = await draw();
		await userEvent.click(radio);
		await expect.element(radio).toHaveFocus();
		expect(getComputedStyle(radio).outlineStyle).toBe('none');
	});

	it('is filled and bordered in the text colour when colours are forced', async () => {
		await draw();
		const rules = forcedColorsRules('Radio');
		expect(rules).toHaveLength(1);
		expect(rules[0].getPropertyValue('background-color')).toBe('canvastext');
		expect(rules[0].getPropertyValue('border-color')).toBe('canvastext');
	});

	it("isn't outranked by one class of the app's own", async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = '.mine { border-color: rgb(255, 0, 0); }';
		document.head.append(style);
		const radio = await draw({ class: 'mine' });
		expect(getComputedStyle(radio).borderColor).toBe(token('--control-borderColor-emphasis'));
	});
});
