// @primer/react 38.50.0's own tests (packages/react/src/Select/Select.test.tsx), case by case, and
// tests of the markup, the starting option and the stylesheet, which Primer checks by screenshot.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { hydrate, unmount } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	portedMarkup,
	selects,
	withSortedAttributes
} from '../../testing/SelectMarkup.js';
import serverMarkup from '../../testing/SelectBound.server.txt?raw';
import SelectOptGroup from './SelectOptGroup.svelte';
import SelectOption from './SelectOption.svelte';
import SelectBound from './SelectBound.test.svelte';
import Selects from './Selects.test.svelte';
import { Select } from './index.js';

type SelectsProps = Parameters<typeof Selects>[1];
type SelectBoundProps = Parameters<typeof SelectBound>[1];

const six = ['one', 'two', 'three', 'four', 'five', 'six'].map((value) => ({
	value,
	text: `Choice ${value}`
}));

async function draw(props: SelectsProps) {
	const drawn = await render(Selects, props);
	const select = drawn.container.querySelector('select');
	if (!select) throw new Error('No select drawn');
	const wrapper = select.parentElement!;
	const arrow = wrapper.querySelector('svg')!;
	return { ...drawn, select, wrapper, arrow };
}

// What a token computes to here, on an element with any other styles given.
function token(name: string, property: string, also: Record<string, string> = {}) {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('span');
	for (const [other, value] of Object.entries(also)) probe.style.setProperty(other, value);
	probe.style.setProperty(property, `var(${name})`);
	document.body.append(probe);
	const value = getComputedStyle(probe).getPropertyValue(property);
	probe.remove();
	return value;
}

// What a system colour computes to here, on an element whose colours aren't forced.
function systemColor(name: string) {
	const probe = document.createElement('span');
	probe.style.setProperty('forced-color-adjust', 'none');
	probe.style.setProperty('color', name);
	document.body.append(probe);
	const value = getComputedStyle(probe).color;
	probe.remove();
	return value;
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
});

describe('Select', () => {
	it('renders with the custom className', async () => {
		await render(Select, { class: 'test-class' });
		const wrappers = document.getElementsByClassName('Select-TextInputWrapper');
		expect(wrappers).toHaveLength(1);
		expect(wrappers[0]).toHaveClass('test-class');
	});

	it('renders Select.Option with the custom className', async () => {
		await render(SelectOption, { class: 'test-class', value: '' });
		expect(document.getElementsByClassName('test-class')).toHaveLength(1);
	});

	it('renders Select.OptGroup with the custom className', async () => {
		await render(SelectOptGroup, { class: 'test-class' });
		expect(document.getElementsByClassName('test-class')).toHaveLength(1);
	});

	it('renders data-component attributes', async () => {
		const { select } = await draw({
			label: 'Choice',
			id: 'grouped',
			groups: [{ label: 'Group one', options: [{ value: 'one', text: 'Choice one' }] }]
		});

		await expect.element(page.getByLabelText('Choice')).toHaveAttribute('data-component', 'Select');
		expect(select.querySelector('optgroup')).toHaveAttribute('data-component', 'Select.OptGroup');
		await expect
			.element(page.getByText('Choice one', { exact: true }))
			.toHaveAttribute('data-component', 'Select.Option');
	});

	it('renders data-component on placeholder option', async () => {
		await draw({
			label: 'Choice',
			id: 'placeholder',
			placeholder: 'Pick a choice',
			options: [{ value: 'one', text: 'Choice one' }]
		});

		await expect
			.element(page.getByText('Pick a choice', { exact: true }))
			.toHaveAttribute('data-component', 'Select.Option');
	});

	it('renders a select input', async () => {
		await draw({ label: 'Choice', id: 'default', options: six });

		await expect.element(page.getByLabelText('Choice')).toBeInTheDocument();
	});

	it('renders a select input with grouped options', async () => {
		const { select } = await draw({
			label: 'Choice',
			id: 'grouped',
			groups: [
				{ label: 'Group one', options: six.slice(0, 3) },
				{ label: 'Group two', options: six.slice(3) }
			]
		});

		expect(select.querySelectorAll('optgroup')).toHaveLength(2);
	});

	it('renders a select input with a placeholder', async () => {
		const { select } = await draw({
			label: 'Choice',
			id: 'placeholder',
			placeholder: 'Pick a choice',
			options: six
		});
		const placeholderOption = page.getByText('Pick a choice', { exact: true });

		await expect.element(page.getByLabelText('Choice')).not.toHaveAttribute('required');

		await expect.element(placeholderOption).toBeInTheDocument();
		expect(placeholderOption.element().tagName.toLowerCase()).toBe('option');
		expect(select.querySelector<HTMLOptionElement>('option:checked')).not.toBeNull();
		await expect.element(placeholderOption).not.toHaveAttribute('disabled');
		await expect.element(placeholderOption).not.toHaveAttribute('hidden');
	});

	it('renders a required select input with a placeholder', async () => {
		const { select } = await draw({
			label: 'Choice',
			id: 'reqWithPlaceholder',
			placeholder: 'Pick a choice',
			required: true,
			options: six
		});
		const placeholderOption = page.getByText('Pick a choice', { exact: true });

		await expect.element(page.getByLabelText('Choice')).toHaveAttribute('required');

		await expect.element(placeholderOption).toBeInTheDocument();
		expect(placeholderOption.element().tagName.toLowerCase()).toBe('option');
		expect(select.querySelector<HTMLOptionElement>('option:checked')).not.toBeNull();
		await expect.element(placeholderOption).toHaveAttribute('disabled');
		await expect.element(placeholderOption).toHaveAttribute('hidden');
	});

	it('renders a disabled select input', async () => {
		await draw({ label: 'Choice', id: 'disabled', disabled: true, options: six });

		await expect.element(page.getByLabelText('Choice')).toHaveAttribute('disabled');
		await expect.element(page.getByLabelText('Choice')).toHaveAttribute('disabled');
	});

	it('trigger changes event when option selected', async () => {
		await draw({
			label: 'Choice',
			id: 'default',
			onchange: (event: Event & { currentTarget: HTMLSelectElement }) => {
				expect(event.currentTarget.value).toBe('one');
			},
			options: six
		});

		await expect.element(page.getByLabelText('Choice')).toBeInTheDocument();

		await userEvent.selectOptions(page.getByLabelText('Choice'), 'one');
	});
});

describe("Select, beyond Primer's tests", () => {
	for (const [shape, props] of Object.entries(selects)) {
		it(`draws Primer's markup, but for its departure: ${shape}`, async () => {
			const { container } = await draw(props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(portedMarkup[shape as keyof typeof portedMarkup]))
			);
		});
	}

	// What the Select starts on, drawn in the browser and hydrated from the server's markup alike.
	// Primer's starts on the same in Chromium 160 under React 19.3.1, but for a required Select with
	// a placeholder: its defaultValue is the placeholder's text, which no option has as its value,
	// so the browser picks the first option it may show, skipping the disabled placeholder.
	const starts: [string, SelectsProps, string][] = [
		['with nothing given, on its first option', {}, 'one'],
		['with a placeholder, on the placeholder', { placeholder: 'Pick a choice' }, ''],
		[
			'when required, with a placeholder, on the placeholder',
			{ placeholder: 'Pick a choice', required: true },
			''
		],
		['with a defaultValue, on that option', { defaultValue: 'two' }, 'two'],
		[
			'with a defaultValue and a placeholder, on that option',
			{ defaultValue: 'two', placeholder: 'Pick a choice' },
			'two'
		],
		['with a value, on that option', { value: 'three' }, 'three'],
		[
			'with a value and a placeholder, on that option',
			{ value: 'three', placeholder: 'Pick a choice' },
			'three'
		]
	];

	for (const [named, props, value] of starts) {
		it(`starts, ${named}`, async () => {
			const { select } = await draw({ ...props, options: six.slice(0, 3) });
			expect(select.value).toBe(value);
		});
	}

	it('starts on its defaultValue among plain options too', async () => {
		const { select } = await draw({ defaultValue: 'two', raw: true, options: six.slice(0, 3) });
		expect(select.value).toBe('two');
	});

	const resets: [string, SelectsProps, string][] = [
		['its defaultValue', { defaultValue: 'two' }, 'two'],
		['its placeholder, when required', { placeholder: 'Pick a choice', required: true }, '']
	];

	for (const [named, props, value] of resets) {
		it(`goes back to ${named} when its form is reset`, async () => {
			const { select, container } = await draw({
				...props,
				label: 'Choice',
				id: 'choice',
				options: six.slice(0, 3)
			});
			const form = document.createElement('form');
			container.before(form);
			form.append(container);
			try {
				await userEvent.selectOptions(page.getByLabelText('Choice'), 'three');
				expect(select.value).toBe('three');
				form.reset();
				expect(select.value).toBe(value);
			} finally {
				form.after(container);
				form.remove();
			}
		});
	}

	it('leaves a required Select with a placeholder unanswered until a choice is made', async () => {
		const { select } = await draw({
			label: 'Choice',
			id: 'unanswered',
			placeholder: 'Pick a choice',
			required: true,
			options: six.slice(0, 3)
		});
		expect(select.validity.valueMissing).toBe(true);
		await userEvent.selectOptions(page.getByLabelText('Choice'), 'two');
		expect(select.validity.valueMissing).toBe(false);
	});

	it('passes the chosen option to onchange', async () => {
		const onchange = vi.fn((event: Event & { currentTarget: HTMLSelectElement }) => {
			return event.currentTarget.value;
		});
		await draw({ label: 'Choice', id: 'chosen', onchange, options: six });
		await userEvent.selectOptions(page.getByLabelText('Choice'), 'four');
		expect(onchange).toHaveBeenCalledOnce();
		expect(onchange).toHaveLastReturnedWith('four');
	});

	it('follows its props as they change', async () => {
		const { select, wrapper, rerender } = await draw({ options: six });
		await rerender({ options: six, disabled: true, validationStatus: 'error', size: 'small' });
		expect(select).toHaveClass('Disabled');
		expect(select).toBeDisabled();
		expect(select).toHaveAttribute('aria-invalid', 'true');
		expect(wrapper).toHaveAttribute('data-disabled', 'true');
		expect(wrapper).toHaveAttribute('data-validation', 'error');
		expect(wrapper).toHaveAttribute('data-size', 'small');
		await rerender({ options: six, disabled: false, validationStatus: undefined, size: undefined });
		expect(select).not.toHaveClass('Disabled');
		expect(select).not.toBeDisabled();
		expect(select).toHaveAttribute('aria-invalid', 'false');
		expect(wrapper).not.toHaveAttribute('data-disabled');
		expect(wrapper).not.toHaveAttribute('data-validation');
		expect(wrapper).not.toHaveAttribute('data-size');
	});

	describe('styles', () => {
		// Primer quotes the arrow's colours under forced colours, 'FieldText' and 'GrayText', which
		// the browser drops, and looks for a disabled Select's arrow inside the select, where it
		// isn't, so Primer's arrow keeps the colour forced on the text around it, disabled or not.
		// In Chromium's emulation FieldText is the same black as that text, so only the disabled
		// arrow tells the port's rules from Primer's.
		it.runIf(server.browser === 'chromium')(
			'draws its arrow in FieldText under forced colours, and in GrayText when disabled',
			async () => {
				await cdp().send('Emulation.setEmulatedMedia', {
					features: [{ name: 'forced-colors', value: 'active' }]
				});
				try {
					const enabled = await draw({ options: six });
					const disabled = await draw({ disabled: true, options: six });
					expect(systemColor('GrayText')).not.toBe(systemColor('FieldText'));
					expect(getComputedStyle(enabled.arrow).fill).toBe(systemColor('FieldText'));
					expect(getComputedStyle(disabled.arrow).fill).toBe(systemColor('GrayText'));
				} finally {
					await cdp().send('Emulation.setEmulatedMedia', { features: [] });
				}
			}
		);

		it('draws a bordered box with the select filling it and the arrow at its right', async () => {
			const { select, wrapper, arrow } = await draw({ options: six });
			const box = getComputedStyle(wrapper);
			expect(box.display).toBe('inline-flex');
			expect(box.position).toBe('relative');
			expect(box.overflow).toBe('hidden');
			expect(box.verticalAlign).toBe('middle');
			expect(box.minHeight).toBe(token('--base-size-32', 'min-height'));
			expect(box.borderTopWidth).toBe(
				token('--borderWidth-thin', 'border-top-width', { 'border-top-style': 'solid' })
			);
			expect(box.borderTopStyle).toBe('solid');
			expect(box.borderTopColor).toBe(token('--control-borderColor-rest', 'border-top-color'));
			expect(box.borderTopLeftRadius).toBe(
				token('--borderRadius-medium', 'border-top-left-radius')
			);
			expect(box.backgroundColor).toBe(token('--bgColor-default', 'background-color'));
			expect(box.boxShadow).toBe(token('--shadow-inset', 'box-shadow'));
			expect(box.paddingLeft).toBe('0px');
			expect(box.paddingRight).toBe('0px');
			expect(box.cursor).toBe('text');

			wrapper.style.fontFamily = 'monospace';
			const field = getComputedStyle(select);
			expect(field.fontFamily).toBe('monospace');
			expect(field.appearance).toBe('none');
			expect(field.borderTopStyle).toBe('none');
			expect(field.backgroundColor).toBe(box.backgroundColor);
			expect(field.cursor).toBe('pointer');
			expect([field.marginTop, field.marginBottom, field.marginLeft]).toEqual([
				'1px',
				'1px',
				'1px'
			]);
			// Each child but the last is spaced from the next, and the arrow is drawn over the select.
			expect(field.marginRight).toBe(token('--base-size-8', 'margin-right'));
			expect(select.getBoundingClientRect().width + 1 + parseFloat(field.marginRight)).toBe(
				wrapper.clientWidth
			);
			expect(field.paddingLeft).toBe(token('--base-size-12', 'padding-left'));
			expect(field.paddingRight).toBe(token('--base-size-12', 'padding-right'));

			const icon = getComputedStyle(arrow);
			expect(icon.position).toBe('absolute');
			expect(icon.pointerEvents).toBe('none');
			expect(icon.right).toBe(token('--base-size-4', 'right'));
			const middle = (rect: DOMRect) => rect.top + rect.height / 2;
			expect(middle(arrow.getBoundingClientRect())).toBeCloseTo(
				middle(wrapper.getBoundingClientRect()),
				0
			);
		});

		// The wrapper's own padding at the sides gives way to TextInputWrapper's, which comes later,
		// in Primer too: a Select is as wide at every size, with its select padded instead.
		it('is the size asked for', async () => {
			const small = await draw({ size: 'small', options: six });
			const smallBox = getComputedStyle(small.wrapper);
			expect(smallBox.minHeight).toBe(token('--base-size-28', 'min-height'));
			expect([smallBox.paddingTop, smallBox.paddingBottom]).toEqual(['3px', '3px']);
			expect([smallBox.paddingLeft, smallBox.paddingRight]).toEqual(['0px', '0px']);
			expect(smallBox.fontSize).toBe(token('--text-body-size-small', 'font-size'));
			expect(getComputedStyle(small.select).paddingLeft).toBe(
				token('--base-size-12', 'padding-left')
			);

			const large = await draw({ size: 'large', options: six });
			const largeBox = getComputedStyle(large.wrapper);
			expect(largeBox.height).toBe(token('--base-size-40', 'height'));
			expect([largeBox.paddingTop, largeBox.paddingBottom]).toEqual(['10px', '10px']);
			expect([largeBox.paddingLeft, largeBox.paddingRight]).toEqual(['0px', '0px']);
			expect(largeBox.fontSize).toBe(token('--text-body-size-medium', 'font-size'));
		});

		it('fills the width it is in when block', async () => {
			const { wrapper } = await draw({ block: true, options: six });
			expect(getComputedStyle(wrapper).display).toBe('flex');
			expect(getComputedStyle(wrapper).width).toBe(`${wrapper.parentElement!.clientWidth}px`);
		});

		it('greys itself out and refuses the pointer when disabled', async () => {
			const { select, wrapper } = await draw({ disabled: true, options: six });
			const box = getComputedStyle(wrapper);
			expect(box.color).toBe(token('--fgColor-disabled', 'color'));
			expect(box.backgroundColor).toBe(token('--control-bgColor-disabled', 'background-color'));
			expect(box.borderTopColor).toBe(token('--control-borderColor-disabled', 'border-top-color'));
			expect(box.boxShadow).toBe('none');
			expect(getComputedStyle(select).cursor).toBe('not-allowed');
			expect(getComputedStyle(select).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		});

		it('takes the colour of its validation status', async () => {
			const error = getComputedStyle(
				(await draw({ validationStatus: 'error', options: six })).wrapper
			);
			expect(error.borderTopColor).toBe(token('--borderColor-danger-emphasis', 'border-top-color'));
			const success = getComputedStyle(
				(await draw({ validationStatus: 'success', options: six })).wrapper
			);
			expect(success.borderTopColor).toBe(token('--bgColor-success-emphasis', 'border-top-color'));
		});

		it('rings itself in the accent colour while the select has focus, or the danger colour on error', async () => {
			const plain = await draw({ label: 'Plain', id: 'plain', options: six });
			await userEvent.click(page.getByLabelText('Plain'));
			const focused = getComputedStyle(plain.wrapper);
			expect(focused.borderTopColor).toBe(
				token('--borderColor-accent-emphasis', 'border-top-color')
			);
			expect(focused.outlineStyle).toBe('solid');
			expect(focused.outlineWidth).toBe(
				token('--borderWidth-thick', 'outline-width', { 'outline-style': 'solid' })
			);
			expect(focused.outlineColor).toBe(token('--borderColor-accent-emphasis', 'outline-color'));
			expect(focused.outlineOffset).toBe('-1px');
			await userEvent.keyboard('{Escape}');

			const wrong = await draw({
				label: 'Wrong',
				id: 'wrong',
				validationStatus: 'error',
				options: six
			});
			await userEvent.click(page.getByLabelText('Wrong'));
			const ringed = getComputedStyle(wrong.wrapper);
			expect(ringed.borderTopColor).toBe(token('--control-borderColor-danger', 'border-top-color'));
			expect(ringed.outlineWidth).toBe('2px');
			expect(ringed.outlineColor).toBe(token('--control-borderColor-danger', 'outline-color'));
			await userEvent.keyboard('{Escape}');
		});
	});
});

describe('Select, given no value', () => {
	const listed = (values: string[]) => values.map((value) => ({ value, text: value }));

	it('stays on the option chosen when its other props change', async () => {
		const { select, rerender } = await draw({ options: listed(['one', 'two']) });
		await userEvent.selectOptions(select, 'two');
		await rerender({ title: 'Changed' });
		await expect.element(select).toHaveAttribute('title', 'Changed');
		expect(select.value).toBe('two');
	});

	// What each is on once its options change, as Primer's is in Chromium 160 under React 19.3.1, but
	// for a defaultValue whose option comes later: Primer's, which sets its options' defaults only as
	// it is first drawn, is then on the first option.
	const changes: [string, SelectsProps, string[], string | undefined, string[], string][] = [
		['its first option, when they come later', {}, [], undefined, ['one', 'two'], 'one'],
		[
			'its defaultValue, when they come later',
			{ defaultValue: 'two' },
			[],
			undefined,
			['one', 'two'],
			'two'
		],
		[
			'its placeholder, when they come later',
			{ placeholder: 'Pick a choice' },
			[],
			undefined,
			['one', 'two'],
			''
		],
		[
			'its first option, when the one chosen goes',
			{},
			['one', 'two', 'three'],
			'two',
			['one', 'three'],
			'one'
		],
		[
			'the option chosen, when others come and go',
			{},
			['one', 'two', 'three'],
			'two',
			['zero', 'one', 'two'],
			'two'
		],
		[
			'the option chosen, beside a defaultValue',
			{ defaultValue: 'one' },
			['one', 'two', 'three'],
			'two',
			['zero', 'one', 'two'],
			'two'
		],
		[
			'the option it started on, when one goes before it',
			{},
			['one', 'two'],
			undefined,
			['zero', 'one', 'two'],
			'one'
		]
	];

	for (const [named, props, before, chosen, after, value] of changes) {
		it(`is on ${named}`, async () => {
			const { select, rerender } = await draw({ ...props, options: listed(before) });
			if (chosen) await userEvent.selectOptions(select, chosen);
			await rerender({ options: listed(after) });
			await expect.element(select).toHaveValue(value);
			expect(select.selectedIndex).not.toBe(-1);
		});
	}

	it('stays on the option its value put it on once the app takes the value away', async () => {
		const { select, rerender } = await draw({ value: 'two', options: listed(['one', 'two']) });
		expect(select.value).toBe('two');
		await rerender({ value: undefined, title: 'Changed' });
		await expect.element(select).toHaveAttribute('title', 'Changed');
		expect(select.value).toBe('two');
	});
});

describe('Select, given a value', () => {
	it('goes to the option of its value when that comes later', async () => {
		const { select, rerender } = await draw({ value: 'two', options: six.slice(0, 1) });
		expect(select.value).toBe('');
		await rerender({ options: six });
		await expect.element(select).toHaveValue('two');
	});

	it('goes to the option of a number', async () => {
		const options = ['1', '2'].map((value) => ({ value, text: value }));
		const { select } = await draw({ value: 2, options });
		expect(select.value).toBe('2');
	});
});

describe('Select, bound with bind:value', () => {
	const select = () => page.getByRole('combobox', { name: 'Bound' });
	const bound = () => page.getByTestId('value');

	it('hands an unset binding the option it is on once its options come', async () => {
		const { rerender } = await render(SelectBound, { choices: [] });
		await expect.element(bound()).toHaveProperty('textContent', '');
		await rerender({ choices: ['one', 'two'] });
		await expect.element(select()).toHaveValue('one');
		await expect.element(bound()).toHaveTextContent('"one"');
	});

	it('hands an unset binding the option it falls to when the one chosen goes', async () => {
		const { rerender } = await render(SelectBound, {});
		await userEvent.selectOptions(select(), 'two');
		await expect.element(bound()).toHaveTextContent('"two"');
		await rerender({ choices: ['one', 'three'] });
		await expect.element(select()).toHaveValue('one');
		await expect.element(bound()).toHaveTextContent('"one"');
	});

	it('keeps the value the app gave the binding while no option has it', async () => {
		const { rerender } = await render(SelectBound, { start: 'two', choices: [] });
		await expect.element(bound()).toHaveTextContent('"two"');
		await rerender({ choices: ['one', 'two'] });
		await expect.element(select()).toHaveValue('two');
		await rerender({ choices: ['one'] });
		await expect.element(select()).toHaveProperty('selectedIndex', -1);
		await expect.element(bound()).toHaveTextContent('"two"');
	});

	it('hands each choice back to the binding', async () => {
		await render(SelectBound, { start: 'one' });
		await userEvent.selectOptions(select(), 'two');
		await expect.element(bound()).toHaveTextContent('"two"');
		await userEvent.selectOptions(select(), 'three');
		await expect.element(bound()).toHaveTextContent('"three"');
	});

	it('has the binding already changed when its change handler runs', async () => {
		await render(SelectBound, { start: 'one' });
		await userEvent.selectOptions(select(), 'two');
		await expect.element(page.getByTestId('seen')).toHaveTextContent('"two"');
	});

	it('is on the option the app sets the binding to', async () => {
		await render(SelectBound, { start: 'one' });
		await expect.element(select()).toHaveValue('one');
		await page.getByRole('button', { name: 'Set value' }).click();
		await expect.element(select()).toHaveValue('three');
	});

	const unset: [string, SelectBoundProps, string][] = [
		['its first option', {}, 'one'],
		['its placeholder', { placeholder: 'Pick a choice' }, ''],
		['its placeholder, when required', { placeholder: 'Pick a choice', required: true }, ''],
		['its defaultValue', { defaultValue: 'two' }, 'two'],
		[
			'its defaultValue, beside a placeholder',
			{ defaultValue: 'two', placeholder: 'Pick a choice' },
			'two'
		]
	];

	for (const [named, props, value] of unset) {
		it(`starts on ${named} when the binding is unset, and sets the binding to it`, async () => {
			await render(SelectBound, props);
			await expect.element(select()).toHaveValue(value);
			await expect.element(bound()).toHaveTextContent(JSON.stringify(value));
		});
	}

	it('starts on the binding, beside a defaultValue', async () => {
		await render(SelectBound, { start: 'three', defaultValue: 'two' });
		await expect.element(select()).toHaveValue('three');
		await expect.element(bound()).toHaveTextContent('"three"');
	});

	// What the server draws for the value "one", beside a placeholder, hydrated after an option is
	// chosen, or none. The placeholder is the select's default, which Svelte selects as it hydrates.
	const early: [string, string | undefined, string][] = [
		['takes an option chosen before the page hydrates', 'two', 'two'],
		['takes the placeholder, chosen before the page hydrates', '', ''],
		['stays on its value when none is chosen before the page hydrates', undefined, 'one']
	];

	for (const [named, chosen, value] of early) {
		it(named, async () => {
			const target = document.createElement('div');
			target.innerHTML = serverMarkup;
			document.body.append(target);
			if (chosen !== undefined) await userEvent.selectOptions(select(), chosen);
			const drawn = target.querySelector('select');
			const props = { start: 'one', placeholder: 'Pick a choice' };
			const app = hydrate(SelectBound, { target, props });
			try {
				await expect.element(bound()).toHaveTextContent(JSON.stringify(value));
				await expect.element(select()).toHaveValue(value);
				expect(target.querySelector('select')).toBe(drawn);
				await page.getByRole('button', { name: 'Set value' }).click();
				await expect.element(select()).toHaveValue('three');
				await expect.element(bound()).toHaveTextContent('"three"');
			} finally {
				await unmount(app);
				target.remove();
			}
		});
	}

	const resets: [string, SelectBoundProps, string][] = [
		['its defaultValue', { defaultValue: 'two' }, 'two'],
		['its placeholder, when required', { placeholder: 'Pick a choice', required: true }, '']
	];

	for (const [named, props, value] of resets) {
		it(`goes back to ${named} when its form is reset, and so does the binding`, async () => {
			const { container } = await render(SelectBound, props);
			const form = document.createElement('form');
			container.before(form);
			form.append(container);
			try {
				await userEvent.selectOptions(select(), 'three');
				await expect.element(bound()).toHaveTextContent('"three"');
				form.reset();
				await expect.element(select()).toHaveValue(value);
				await expect.element(bound()).toHaveTextContent(JSON.stringify(value));
			} finally {
				form.after(container);
				form.remove();
			}
		});
	}
});
