// @primer/react 38.50.0's own tests (packages/react/src/Checkbox/Checkbox.test.tsx), case by case,
// less the two of a ref, which are in ../ref.svelte.spec.ts, and tests of the keyboard and of the
// stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import '@primer/primitives/dist/css/functional/themes/dark.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { CheckboxGroupContext } from '../CheckboxGroup/CheckboxGroupContext.js';
import Checkbox from './Checkbox.svelte';
import Checkboxes from './Checkboxes.test.svelte';
import CheckboxBound from './CheckboxBound.test.svelte';
import CheckboxSpread from './CheckboxSpread.test.svelte';
import CheckboxToggled from './CheckboxToggled.test.svelte';
import type { CheckboxProps } from './types.js';

async function draw(props: CheckboxProps = {}) {
	const { container } = await render(Checkbox, props);
	const checkbox = container.querySelector('input');
	if (!(checkbox instanceof HTMLInputElement)) throw new Error('No Checkbox drawn');
	return checkbox;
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

// The selector of each rule that holds an @media (forced-colors: active) rule, in a rule for the
// class, with what that media rule sets.
function forcedColorsRules(className: string) {
	const found: { selector: string; style: CSSStyleDeclaration }[] = [];
	const walk = (rules: CSSRuleList, selector: string | undefined) => {
		for (const rule of rules) {
			if (rule instanceof CSSStyleRule) {
				const inClass = selector ?? (rule.selectorText.includes(`.${className}.`) ? '' : undefined);
				walk(rule.cssRules, inClass === undefined ? undefined : rule.selectorText);
			} else if (rule instanceof CSSMediaRule && rule.conditionText === '(forced-colors: active)') {
				if (selector !== undefined)
					for (const inner of rule.cssRules)
						if ('style' in inner) found.push({ selector, style: (inner as CSSStyleRule).style });
			} else if (rule instanceof CSSGroupingRule) {
				walk(rule.cssRules, selector);
			}
		}
	};
	for (const sheet of document.styleSheets) walk(sheet.cssRules, undefined);
	return found;
}

// The checkmark's mask is an SVG of a tick, 12 by 9, and the indeterminate one a dash, 10 by 2.
const tick = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOSIg';
const dash = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iMiIg';

beforeEach(() => {
	vi.clearAllMocks();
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

describe('Checkbox', () => {
	it('renders with the custom className', async () => {
		const checkbox = await draw({ class: 'test-class-name' });
		expect(checkbox).toHaveClass('test-class-name');
		expect(checkbox).toHaveClass('Checkbox');
	});

	it('renders a valid checkbox input', async () => {
		await draw();
		await expect.element(page.getByRole('checkbox')).toBeInTheDocument();
	});

	it('renders data-component attribute', async () => {
		await draw();
		await expect.element(page.getByRole('checkbox')).toHaveAttribute('data-component', 'Checkbox');
	});

	it('renders an unchecked checkbox by default', async () => {
		await draw();
		await expect.element(page.getByRole('checkbox')).not.toBeChecked();
	});

	it('renders an active checkbox when checked attribute is passed', async () => {
		await draw({ checked: true, onchange: vi.fn() });
		await expect.element(page.getByRole('checkbox')).toBeChecked();
	});

	it('accepts a change handler that can alter the checkbox state', async () => {
		const handleChange = vi.fn();
		await draw({ onchange: handleChange });
		const checkbox = page.getByRole('checkbox');
		await expect.element(checkbox).not.toBeChecked();

		await checkbox.click();
		expect(handleChange).toHaveBeenCalled();
		await expect.element(checkbox).toBeChecked();

		await checkbox.click();
		expect(handleChange).toHaveBeenCalled();
		await expect.element(checkbox).not.toBeChecked();
	});

	it('renders an indeterminate prop correctly', async () => {
		await draw({ indeterminate: true, checked: true, onchange: vi.fn() });
		const checkbox = page.getByRole('checkbox');
		await expect.element(checkbox).toBePartiallyChecked();
		expect(checkbox.element()).toHaveProperty('checked', false);
		expect(checkbox.element()).toHaveProperty('indeterminate', true);
	});

	it('renders an inactive checkbox state correctly', async () => {
		const handleChange = vi.fn();
		const { rerender } = await render(Checkbox, { disabled: true, onchange: handleChange });
		const checkbox = page.getByRole('checkbox');

		await expect.element(checkbox).toBeDisabled();
		await expect.element(checkbox).not.toBeChecked();

		await checkbox.click({ force: true });
		await expect.element(checkbox).toBeDisabled();
		await expect.element(checkbox).not.toBeChecked();

		// remove disabled attribute and retest
		await rerender({ disabled: undefined });
		await expect.element(checkbox).toBeEnabled();
	});

	it('renders an uncontrolled component correctly', async () => {
		await draw({ defaultChecked: true });
		const checkbox = page.getByRole('checkbox');
		await expect.element(checkbox).toBeChecked();

		await checkbox.click();
		await expect.element(checkbox).not.toBeChecked();
	});

	it('renders an aria-checked attribute correctly', async () => {
		const handleChange = vi.fn();
		const { rerender } = await render(Checkbox, { checked: false, onchange: handleChange });
		const checkbox = page.getByRole('checkbox');
		await expect.element(checkbox).toHaveAttribute('aria-checked', 'false');

		await rerender({ checked: true });
		await expect.element(checkbox).toHaveAttribute('aria-checked', 'true');

		await rerender({ indeterminate: true, checked: true });
		await expect.element(checkbox).toHaveAttribute('aria-checked', 'mixed');
	});

	it('renders an invalid aria state when validation prop indicates an error', async () => {
		const { rerender } = await render(Checkbox, { onchange: vi.fn() });
		const checkbox = page.getByRole('checkbox');
		await expect.element(checkbox).toHaveAttribute('aria-invalid', 'false');

		await rerender({ validationStatus: 'success' });
		await expect.element(checkbox).toHaveAttribute('aria-invalid', 'false');

		await rerender({ validationStatus: 'error' });
		await expect.element(checkbox).toHaveAttribute('aria-invalid', 'true');
	});

	it('renders an aria state indicating the field is required', async () => {
		const { rerender } = await render(Checkbox, { onchange: vi.fn() });
		const checkbox = page.getByRole('checkbox');
		await expect.element(checkbox).toHaveAttribute('aria-required', 'false');

		await rerender({ required: true });
		await expect.element(checkbox).toHaveAttribute('aria-required', 'true');
	});
});

describe('Checkbox, its attributes', () => {
	it('takes another data-component from a component that draws it', async () => {
		await draw({ 'data-component': 'Other' });
		await expect.element(page.getByRole('checkbox')).toHaveAttribute('data-component', 'Other');
	});

	it('is named for its value unless it is given a name', async () => {
		await render(Checkboxes, {
			checkboxes: [
				{ value: 'tea', 'aria-label': 'Tea' },
				{ value: 'milk', name: 'extras', 'aria-label': 'Milk' }
			]
		});
		await expect
			.element(page.getByRole('checkbox', { name: 'Tea' }))
			.toHaveAttribute('name', 'tea');
		await expect
			.element(page.getByRole('checkbox', { name: 'Milk' }))
			.toHaveAttribute('name', 'extras');
	});

	it('says it is checked when it starts checked with no checked prop', async () => {
		await draw({ defaultChecked: true });
		await expect.element(page.getByRole('checkbox')).toHaveAttribute('aria-checked', 'true');
	});

	it('updates aria-checked and indeterminate as its parent changes its props', async () => {
		await render(CheckboxToggled);
		const checkbox = page.getByRole('checkbox', { name: 'Box' });
		await expect.element(checkbox).toHaveAttribute('aria-checked', 'false');

		await page.getByRole('button', { name: 'Toggle checked' }).click();
		await expect.element(checkbox).toHaveAttribute('aria-checked', 'true');

		await page.getByRole('button', { name: 'Toggle indeterminate' }).click();
		await expect.element(checkbox).toHaveAttribute('aria-checked', 'mixed');
		expect(checkbox.element()).toHaveProperty('indeterminate', true);

		await page.getByRole('button', { name: 'Toggle indeterminate' }).click();
		await expect.element(checkbox).toHaveAttribute('aria-checked', 'true');
		expect(checkbox.element()).toHaveProperty('indeterminate', false);
	});

	it('stays indeterminate when pressed while its prop says so', async () => {
		const handleChange = vi.fn();
		const checkbox = await draw({ indeterminate: true, onchange: handleChange });
		await userEvent.click(checkbox);
		expect(handleChange).toHaveBeenCalledOnce();
		expect(checkbox.indeterminate).toBe(true);
		expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
	});

	// Primer's, in Chromium 160 under React 19.3.1, stays unchecked through each click while it is
	// indeterminate, however it was given its checked state.
	const mixed: [string, CheckboxProps][] = [
		['with no checked prop', {}],
		['with checked false', { checked: false }],
		['with defaultChecked', { defaultChecked: true }]
	];

	for (const [named, props] of mixed) {
		it(`stays unchecked and out of its form when clicked while indeterminate, ${named}`, async () => {
			const { container } = await render(Checkbox, {
				...props,
				indeterminate: true,
				value: 'tea',
				'aria-label': 'Tea'
			});
			const form = document.createElement('form');
			container.before(form);
			form.append(container);
			try {
				const checkbox = page.getByRole('checkbox', { name: 'Tea' });
				for (let click = 0; click < 2; click++) {
					await userEvent.click(checkbox);
					expect(checkbox.element()).toHaveProperty('checked', false);
					expect(checkbox.element()).toHaveProperty('indeterminate', true);
					await expect.element(checkbox).toHaveAttribute('aria-checked', 'mixed');
					expect(new FormData(form).has('tea')).toBe(false);
				}
			} finally {
				form.after(container);
				form.remove();
			}
		});
	}
});

describe('Checkbox, given no checked', () => {
	const box = () => page.getByRole('checkbox', { name: 'Box' });

	it('stays as it was clicked when its other props change', async () => {
		const { rerender } = await render(Checkboxes, { checkboxes: [{ 'aria-label': 'Box' }] });
		await userEvent.click(box());
		await rerender({ checkboxes: [{ 'aria-label': 'Box', title: 'Changed' }] });
		await expect.element(box()).toHaveAttribute('title', 'Changed');
		await expect.element(box()).toBeChecked();
		await expect.element(box()).toHaveAttribute('aria-checked', 'true');
	});

	it('stays as it was clicked when its change handler changes its other props', async () => {
		await render(CheckboxSpread);
		// A click from a script runs its handlers with no update between them, unlike a user's.
		(box().element() as HTMLInputElement).click();
		await expect.element(box()).toHaveAttribute('title', 'Changed');
		await expect.element(box()).toBeChecked();
	});

	it('stays on its defaultChecked when its other props change', async () => {
		const given = { 'aria-label': 'Box', defaultChecked: true };
		const { rerender } = await render(Checkboxes, { checkboxes: [given] });
		await rerender({ checkboxes: [{ ...given, title: 'Changed' }] });
		await expect.element(box()).toHaveAttribute('title', 'Changed');
		await expect.element(box()).toBeChecked();
	});

	it('stays as its checked prop had it once the app takes the prop away', async () => {
		const { rerender } = await render(Checkboxes, {
			checkboxes: [{ 'aria-label': 'Box', checked: true }]
		});
		await rerender({ checkboxes: [{ 'aria-label': 'Box', title: 'Changed' }] });
		await expect.element(box()).toHaveAttribute('title', 'Changed');
		await expect.element(box()).toBeChecked();
	});
});

describe('Checkbox, in a group', () => {
	it("calls the group's change handler, then its own", async () => {
		const calls: string[] = [];
		const group: CheckboxGroupContext = {
			onchange: (event) => calls.push(`group ${event.currentTarget.value}`)
		};
		const tea: CheckboxProps = {
			value: 'tea',
			'aria-label': 'Tea',
			onchange: (event) => calls.push(`own ${event.currentTarget.value}`)
		};
		await render(Checkboxes, { group, checkboxes: [tea] });
		await userEvent.click(page.getByRole('checkbox', { name: 'Tea' }));
		expect(calls).toEqual(['group tea', 'own tea']);
	});
});

describe('Checkbox, bound with bind:checked', () => {
	const box = () => page.getByRole('checkbox', { name: 'Bound' });
	const bound = () => page.getByTestId('checked');

	it('hands each click back to the binding', async () => {
		await render(CheckboxBound, { start: false });
		await userEvent.click(box());
		await expect.element(bound()).toHaveTextContent('true');
		await userEvent.click(box());
		await expect.element(bound()).toHaveTextContent('false');
	});

	it('has the binding already changed when its change handler runs', async () => {
		await render(CheckboxBound, { start: false });
		await userEvent.click(box());
		await expect.element(page.getByTestId('seen')).toHaveTextContent('true');
	});

	it('is checked and unchecked as the app sets the binding', async () => {
		await render(CheckboxBound, { start: false });
		await page.getByRole('button', { name: 'Set checked' }).click();
		await expect.element(box()).toBeChecked();
		await expect.element(box()).toHaveAttribute('aria-checked', 'true');
		await page.getByRole('button', { name: 'Set checked' }).click();
		await expect.element(box()).not.toBeChecked();
		await expect.element(box()).toHaveAttribute('aria-checked', 'false');
	});

	it('starts on its defaultChecked when the binding is unset, and sets the binding to it', async () => {
		await render(CheckboxBound, { defaultChecked: true });
		await expect.element(box()).toBeChecked();
		await expect.element(bound()).toHaveTextContent('true');
	});

	it('goes back to its defaultChecked when its form is reset, and so does the binding', async () => {
		const { container } = await render(CheckboxBound, { start: false, defaultChecked: false });
		const form = document.createElement('form');
		container.before(form);
		form.append(container);
		try {
			await userEvent.click(box());
			await expect.element(bound()).toHaveTextContent('true');
			form.reset();
			await expect.element(box()).not.toBeChecked();
			await expect.element(bound()).toHaveTextContent('false');
		} finally {
			form.after(container);
			form.remove();
		}
	});

	it('hands a click back while its indeterminate prop keeps it mixed', async () => {
		await render(CheckboxBound, { start: false, indeterminate: true });
		await userEvent.click(box());
		await expect.element(bound()).toHaveTextContent('true');
		const checkbox = box().element() as HTMLInputElement;
		expect(checkbox.indeterminate).toBe(true);
		expect(checkbox.checked).toBe(false);
		expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
	});
});

describe('Checkbox, by keyboard', () => {
	it('is checked and unchecked with the space bar, telling its change handler', async () => {
		const handleChange = vi.fn();
		const checkbox = await draw({ onchange: handleChange });
		await userEvent.tab();
		await expect.element(checkbox).toHaveFocus();

		await userEvent.keyboard(' ');
		await expect.element(checkbox).toBeChecked();
		await userEvent.keyboard(' ');
		await expect.element(checkbox).not.toBeChecked();
		expect(handleChange).toHaveBeenCalledTimes(2);
	});
});

describe('Checkbox, its look', () => {
	it('is a 16px square with small rounded corners and a thin border', async () => {
		const style = getComputedStyle(await draw());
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
		expect(style.borderRadius).toBe(token('--borderRadius-small', 'width'));
	});

	it('hides its checkmark when unchecked, clipping it away', async () => {
		const mark = getComputedStyle(await draw(), '::before');
		expect(mark.visibility).toBe('hidden');
		expect(mark.animationName).toMatch(/checkmarkOut$/);
		expect(mark.transition).toBe('visibility 0s linear 0.23s');
	});

	it('eases its border colour as it changes, and not its background', async () => {
		const unchecked = getComputedStyle(await draw());
		expect(unchecked.transitionProperty).toBe('background-color, border-color');
		expect(unchecked.transitionDuration).toBe('0s, 0.08s');
		expect(unchecked.transitionTimingFunction).toBe('ease, cubic-bezier(0.33, 1, 0.68, 1)');
		document.body.replaceChildren();

		const checked = getComputedStyle(await draw({ checked: true }));
		expect(checked.transitionTimingFunction).toBe('ease, cubic-bezier(0.32, 0, 0.67, 0)');
	});

	it('is filled in the checked colour with a tick when checked', async () => {
		const checkbox = await draw({ checked: true });
		const style = getComputedStyle(checkbox);
		expect(style.backgroundColor).toBe(token('--control-checked-bgColor-rest'));
		expect(style.borderColor).toBe(token('--control-checked-bgColor-rest'));
		const mark = getComputedStyle(checkbox, '::before');
		expect(mark.visibility).toBe('visible');
		expect(mark.backgroundColor).toBe(token('--fgColor-onEmphasis'));
		expect(mark.maskImage).toContain(tick);
		expect(mark.maskSize).toMatch(/^75%( auto)?$/);
		expect(mark.animationName).toMatch(/checkmarkIn$/);
		expect(mark.animationDelay).toBe('0.08s');
	});

	it('is filled in the checked colour with a dash when indeterminate', async () => {
		const checkbox = await draw({ indeterminate: true });
		expect(getComputedStyle(checkbox).backgroundColor).toBe(
			token('--control-checked-bgColor-rest')
		);
		const mark = getComputedStyle(checkbox, '::before');
		expect(mark.visibility).toBe('visible');
		expect(mark.maskImage).toContain(dash);
		expect(mark.animationName).toMatch(/checkmarkIn$/);
	});

	it('is greyed out and refuses the pointer when disabled', async () => {
		const style = getComputedStyle(await draw({ disabled: true }));
		expect(style.backgroundColor).toBe(token('--control-bgColor-disabled'));
		expect(style.borderColor).toBe(token('--control-borderColor-disabled'));
		expect(style.cursor).toBe('not-allowed');
	});

	it('greys its fill and tick when checked and disabled', async () => {
		// In the dark theme, whose disabled tick isn't the same white as the tick.
		document.documentElement.dataset.colorMode = 'dark';
		expect(token('--control-checked-fgColor-disabled')).not.toBe(token('--fgColor-onEmphasis'));
		const checkbox = await draw({ checked: true, disabled: true });
		const style = getComputedStyle(checkbox);
		expect(style.backgroundColor).toBe(token('--control-checked-bgColor-disabled'));
		expect(style.borderColor).toBe(token('--control-checked-borderColor-disabled'));
		expect(style.opacity).toBe('1');
		expect(getComputedStyle(checkbox, '::before').backgroundColor).toBe(
			token('--control-checked-fgColor-disabled')
		);
	});

	it('shows the focus ring outside it after a Tab', async () => {
		const checkbox = await draw();
		await userEvent.tab();
		await expect.element(checkbox).toHaveFocus();
		const style = getComputedStyle(checkbox);
		expect(style.outlineStyle).toBe('solid');
		expect(style.outlineWidth).toBe('2px');
		expect(style.outlineColor).toBe(token('--focus-outlineColor'));
		expect(style.outlineOffset).toBe('2px');
		expect(style.boxShadow).toBe('none');
	});

	it('shows no focus ring after a click', async () => {
		const checkbox = await draw();
		await userEvent.click(checkbox);
		await expect.element(checkbox).toHaveFocus();
		expect(getComputedStyle(checkbox).outlineStyle).toBe('none');
	});

	it('is filled and bordered in the text colour when checked and colours are forced', async () => {
		await draw();
		const rules = forcedColorsRules('Checkbox');
		expect(rules).toHaveLength(1);
		expect(rules[0].selector).toMatch(/^&:checked,\s*&:indeterminate$/);
		expect(rules[0].style.getPropertyValue('background-color')).toBe('canvastext');
		expect(rules[0].style.getPropertyValue('border-color')).toBe('canvastext');
	});

	it("isn't outranked by one class of the app's own", async () => {
		const style = document.createElement('style');
		style.id = 'page-style';
		style.textContent = '.mine { border-color: rgb(255, 0, 0); }';
		document.head.append(style);
		const checkbox = await draw({ class: 'mine' });
		expect(getComputedStyle(checkbox).borderColor).toBe(token('--control-borderColor-emphasis'));
	});
});
