// @primer/react 38.50.0's own tests (packages/react/src/CheckboxGroup/CheckboxGroup.test.tsx), case
// by case, and tests of the markup and of the values it passes to onchange. Like Primer's tests,
// these draw each checkbox in a FormControl.
// CheckboxGroup draws its parts and styles them as RadioGroup does, which RadioGroup's specs test.
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	withSortedAttributes
} from '../../testing/CheckboxGroupMarkup.js';
import type { CheckboxProps } from '../Checkbox/types.js';
import CheckboxGroupBound from './CheckboxGroupBound.test.svelte';
import Grouped from './Grouped.test.svelte';
import { CheckboxGroup } from './index.js';

type GroupedProps = Parameters<typeof Grouped>[1];

const choices = [
	{ value: 'one', labelText: 'Choice one' },
	{ value: 'two', labelText: 'Choice two' },
	{ value: 'three', labelText: 'Choice three' }
];

async function draw(props: GroupedProps) {
	const drawn = await render(Grouped, props);
	const root = drawn.container.firstElementChild;
	if (!(root instanceof HTMLElement)) throw new Error('No CheckboxGroup drawn');
	return { ...drawn, root };
}

// The selected values each call to an onchange was given.
function selections(onchange: ReturnType<typeof vi.fn<(selected: string[]) => void>>) {
	return onchange.mock.calls.map(([selected]) => selected);
}

describe('CheckboxGroup', () => {
	it('renders with the custom className', async () => {
		await draw({ class: 'test-class', label: { text: 'Choices' } });
		const groups = document.getElementsByClassName('GroupFieldset');
		expect(groups).toHaveLength(1);
		expect(groups[0]).toHaveClass('test-class');
	});

	it('renders the caption with the custom className', async () => {
		await render(CheckboxGroup.Caption, { class: 'test-class' });
		const captions = document.getElementsByClassName('CheckboxOrRadioGroupCaption');
		expect(captions).toHaveLength(1);
		expect(captions[0]).toHaveClass('test-class');
	});

	it('renders the label with the custom className', async () => {
		await render(CheckboxGroup.Label, { class: 'test-class' });
		const labels = document.getElementsByClassName('RadioGroupLabel');
		expect(labels).toHaveLength(1);
		expect(labels[0]).toHaveClass('test-class');
	});

	it('renders data-component attribute', async () => {
		await draw({ label: { text: 'Choices' }, checkboxes: [choices[0]] });

		await expect
			.element(page.getByRole('group'))
			.toHaveAttribute('data-component', 'CheckboxGroup');
	});

	it('renders data-component attributes for subcomponents', async () => {
		const { container } = await draw({
			label: { text: 'Choices' },
			caption: { text: 'Help text' },
			validation: { text: 'Error text', variant: 'error' },
			checkboxes: [choices[0]]
		});

		await expect
			.element(container.querySelector<HTMLElement>('[data-component="CheckboxGroup.Label"]'))
			.toBeInTheDocument();
		await expect
			.element(container.querySelector<HTMLElement>('[data-component="CheckboxGroup.Caption"]'))
			.toBeInTheDocument();
		await expect
			.element(container.querySelector<HTMLElement>('[data-component="CheckboxGroup.Validation"]'))
			.toBeInTheDocument();
	});

	it('renders a disabled group of inputs', async () => {
		await draw({ disabled: true, label: { text: 'Choices' }, checkboxes: choices });
		const checkboxInputs = page.getByRole('checkbox').elements();
		const fieldset = page.getByRole('group');

		expect(checkboxInputs).toHaveLength(3);
		for (const checkboxInput of checkboxInputs) {
			await expect.element(checkboxInput).toBeDisabled();
		}

		// Vitest's toBeDisabled counts only a button, input, select, textarea, option or optgroup as
		// disabled by its own attribute, so the fieldset is checked by :disabled.
		expect(fieldset.element().matches(':disabled')).toBe(true);
	});

	it('renders a required group of inputs', async () => {
		await draw({ required: true, label: { text: 'Choices' }, checkboxes: choices });
		const requiredIndicator = page.getByTitle('required field');

		await expect.element(requiredIndicator).toBeInTheDocument();
	});

	it('calls onChange handlers passed to CheckboxGroup and Checkbox', async () => {
		const handleParentChange = vi.fn();
		const handleCheckboxChange = vi.fn();
		await draw({
			onchange: handleParentChange,
			label: { text: 'Choices' },
			checkboxes: [{ ...choices[0], onchange: handleCheckboxChange }, choices[1], choices[2]]
		});
		const checkbox = page.getByLabelText('Choice one');

		expect(handleParentChange).not.toHaveBeenCalled();
		expect(handleCheckboxChange).not.toHaveBeenCalled();
		await userEvent.click(checkbox);
		expect(handleParentChange).toHaveBeenCalled();
		expect(handleCheckboxChange).toHaveBeenCalled();
	});

	it('calls onChange handler on CheckboxGroup with selected values', async () => {
		const handleParentChange = vi.fn();
		await draw({
			onchange: handleParentChange,
			label: { text: 'Choices' },
			checkboxes: [choices[0], { ...choices[1], defaultChecked: true }, choices[2]]
		});

		const checkbox = page.getByLabelText('Choice one');

		expect(handleParentChange).not.toHaveBeenCalled();
		await userEvent.click(checkbox);
		expect(handleParentChange).toHaveBeenCalledWith(
			['two', 'one'],
			expect.objectContaining({
				target: expect.objectContaining({
					value: 'one'
				}) as unknown
			})
		);
		await userEvent.click(checkbox);
		expect(handleParentChange).toHaveBeenCalledWith(
			['two'],
			expect.objectContaining({
				target: expect.objectContaining({
					value: 'one'
				}) as unknown
			})
		);
	});
});

describe("CheckboxGroup, beyond Primer's tests", () => {
	const shapes: Record<keyof typeof primerMarkup, GroupedProps> = {
		labelled: { id: 'g', label: { text: 'Size' }, child: true },
		hiddenLabel: { id: 'g', label: { text: 'Size', visuallyHidden: true }, child: true },
		everything: {
			id: 'g',
			required: true,
			disabled: true,
			class: 'mine',
			label: { text: 'Size', class: 'lab' },
			caption: { text: 'Pick one', class: 'cap' },
			validation: { text: 'Wrong', variant: 'error' },
			child: true
		},
		success: {
			id: 'g',
			label: { text: 'Size' },
			validation: { text: 'Good', variant: 'success' },
			child: true
		},
		unlabelled: {
			id: 'g',
			'aria-labelledby': 'ext',
			required: true,
			caption: { text: 'Pick one' },
			validation: { text: 'Wrong', variant: 'error' },
			child: true
		},
		bare: { id: 'g', 'aria-labelledby': 'ext', child: true }
	};

	for (const [shape, props] of Object.entries(shapes)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await draw(props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('passes the values checked after each change to onchange, each in a list of its own', async () => {
		const onchange = vi.fn<(selected: string[]) => void>();
		await draw({ onchange, label: { text: 'Choices' }, checkboxes: choices });
		await userEvent.click(page.getByLabelText('Choice two'));
		await userEvent.click(page.getByLabelText('Choice three'));
		await userEvent.click(page.getByLabelText('Choice two'));
		await userEvent.click(page.getByLabelText('Choice one'));
		expect(selections(onchange)).toEqual([['two'], ['two', 'three'], ['three'], ['three', 'one']]);
	});

	it('counts a checkbox that starts checked by checked, as by defaultChecked', async () => {
		const onchange = vi.fn<(selected: string[]) => void>();
		await draw({
			onchange,
			label: { text: 'Choices' },
			checkboxes: [{ ...choices[0], checked: true }, choices[1]]
		});
		await userEvent.click(page.getByLabelText('Choice two'));
		expect(selections(onchange)).toEqual([['one', 'two']]);
	});

	it('lists the values that start checked in the order of their checkboxes, as Primer does', async () => {
		const onchange = vi.fn<(selected: string[]) => void>();
		await draw({
			onchange,
			label: { text: 'Choices' },
			checkboxes: [
				{ ...choices[0], defaultChecked: true },
				choices[1],
				{ ...choices[2], defaultChecked: true }
			]
		});
		await userEvent.click(page.getByLabelText('Choice two'));
		expect(selections(onchange)).toEqual([['one', 'three', 'two']]);
	});

	it('takes a starting value out when its checkbox is unchecked', async () => {
		const onchange = vi.fn<(selected: string[]) => void>();
		await draw({
			onchange,
			label: { text: 'Choices' },
			checkboxes: [choices[0], { ...choices[1], defaultChecked: true }]
		});
		await userEvent.click(page.getByLabelText('Choice two'));
		expect(selections(onchange)).toEqual([[]]);
	});

	it("counts a checkbox that starts checked inside a wrapper, which Primer doesn't", async () => {
		const onchange = vi.fn<(selected: string[]) => void>();
		await draw({
			onchange,
			wrapped: true,
			label: { text: 'Choices' },
			checkboxes: [choices[0], { ...choices[1], defaultChecked: true }]
		});
		await userEvent.click(page.getByLabelText('Choice one'));
		expect(selections(onchange)).toEqual([['two', 'one']]);
	});

	it("doesn't count a checkbox that appears checked after it is drawn, as Primer doesn't", async () => {
		const onchange = vi.fn<(selected: string[]) => void>();
		const props: GroupedProps = {
			onchange,
			label: { text: 'Choices' },
			checkboxes: [choices[0], choices[1]]
		};
		const { rerender } = await draw(props);
		await rerender({
			...props,
			checkboxes: [...choices.slice(0, 2), { ...choices[2], defaultChecked: true }]
		});
		await expect.element(page.getByLabelText('Choice three')).toBeChecked();
		await userEvent.click(page.getByLabelText('Choice one'));
		expect(selections(onchange)).toEqual([['one']]);
	});

	it("doesn't count a checkbox that starts checked without a value, as Primer doesn't", async () => {
		const onchange = vi.fn<(selected: string[]) => void>();
		await draw({
			onchange,
			label: { text: 'Choices' },
			checkboxes: [
				{ labelText: 'No value', defaultChecked: true },
				{ labelText: 'Empty value', value: '', defaultChecked: true },
				choices[0]
			]
		});
		await userEvent.click(page.getByLabelText('Choice one'));
		expect(selections(onchange)).toEqual([['one']]);
	});

	it('counts only the checkboxes inside it', async () => {
		const first = vi.fn<(selected: string[]) => void>();
		const second = vi.fn<(selected: string[]) => void>();
		await draw({
			onchange: first,
			label: { text: 'First' },
			checkboxes: [
				{ value: 'a', labelText: 'A', defaultChecked: true },
				{ value: 'b', labelText: 'B' }
			]
		});
		await draw({
			onchange: second,
			label: { text: 'Second' },
			checkboxes: [
				{ value: 'c', labelText: 'C', defaultChecked: true },
				{ value: 'd', labelText: 'D' }
			]
		});
		await userEvent.click(page.getByLabelText('B'));
		await userEvent.click(page.getByLabelText('D'));
		expect(selections(first)).toEqual([['a', 'b']]);
		expect(selections(second)).toEqual([['c', 'd']]);
	});

	it('follows its props as they change, keeping its list only while it has an onchange, as Primer does', async () => {
		const onchange = vi.fn<(selected: string[]) => void>();
		const props: GroupedProps = {
			label: { text: 'Choices' },
			checkboxes: [choices[0], { ...choices[1], defaultChecked: true }, choices[2]]
		};
		const { root, rerender } = await draw(props);
		await userEvent.click(page.getByLabelText('Choice one'));
		await expect.element(page.getByLabelText('Choice one')).toBeChecked();

		await rerender({ ...props, onchange, disabled: true });
		expect(root.querySelector('fieldset')!.matches(':disabled')).toBe(true);

		await rerender({ ...props, onchange, disabled: false });
		expect(root.querySelector('fieldset')!.matches(':disabled')).toBe(false);
		await userEvent.click(page.getByLabelText('Choice three'));
		expect(selections(onchange)).toEqual([['two', 'three']]);
	});
});

describe('CheckboxGroup, bound with bind:value', () => {
	const box = (choice: string) => page.getByRole('checkbox', { name: `Choice ${choice}` });
	const press = (name: string) => page.getByRole('button', { name }).click();

	const expectText = (id: string, list: string[]) =>
		expect.element(page.getByTestId(id)).toHaveTextContent(JSON.stringify(list));
	const expectBound = (list: string[]) => expectText('value', list);

	async function expectChecked(...choices: string[]) {
		for (const choice of ['one', 'two', 'three']) {
			const checked = choices.includes(choice);
			await expect.element(box(choice)).toHaveProperty('checked', checked);
			await expect.element(box(choice)).toHaveAttribute('aria-checked', String(checked));
		}
	}

	for (const start of [undefined, []]) {
		it(`hands each click to the binding, starting ${start ? 'empty' : 'unset'}`, async () => {
			await render(CheckboxGroupBound, { start });
			await userEvent.click(box('two'));
			await expectBound(['two']);
			await userEvent.click(box('one'));
			await expectBound(['two', 'one']);
			await userEvent.click(box('two'));
			await expectBound(['one']);
			await expectChecked('one');
		});
	}

	it('has the binding already changed when its onchange runs, which is given the same', async () => {
		await render(CheckboxGroupBound, { start: ['one'] });
		await userEvent.click(box('two'));
		await expectText('seen', ['one', 'two']);
		await expectText('given', ['one', 'two']);
	});

	it('checks the checkboxes of the value the app gives it, and unchecks the rest', async () => {
		await render(CheckboxGroupBound, {
			start: ['one', 'three'],
			checkboxes: { two: { checked: true } }
		});
		await expectChecked('one', 'three');
		await press('Set three');
		await expectChecked('three');
		await press('Set none');
		await expectChecked();
	});

	it('checks a checkbox whose value the app adds to its list', async () => {
		await render(CheckboxGroupBound, { start: ['one'] });
		await press('Add three');
		await expectChecked('one', 'three');
	});

	it('gives onchange what the app has set since, not only what was clicked', async () => {
		await render(CheckboxGroupBound, { start: ['one'] });
		await press('Set three');
		await userEvent.click(box('two'));
		await expectText('given', ['three', 'two']);
	});

	it('leaves the list the app gives it as it was, handing the binding another', async () => {
		const value = ['one'];
		const onchange = vi.fn<(selected: string[]) => void>();
		await draw({ value, onchange, label: { text: 'Choices' }, checkboxes: choices });
		await userEvent.click(page.getByLabelText('Choice two'));
		expect(selections(onchange)).toEqual([['one', 'two']]);
		expect(value).toEqual(['one']);
	});

	it('keeps a value that no checkbox has', async () => {
		await render(CheckboxGroupBound, { start: ['four', 'one'] });
		await userEvent.click(box('one'));
		await expectBound(['four']);
	});

	it('leaves each checkbox to its own checked once the app takes its value away', async () => {
		await render(CheckboxGroupBound, { start: ['one'], checkboxes: { two: { checked: true } } });
		await userEvent.click(box('three'));
		await expectChecked('one', 'three');
		await press('Unset');
		await expectChecked('two');
		await userEvent.click(box('one'));
		await expectBound(['one', 'two']);
		await expectText('given', ['one', 'two']);
	});

	const starts: [string, Partial<CheckboxProps> | undefined, string[]][] = [
		['a checkbox checked by its checked prop', { checked: true }, ['two']],
		['a checkbox checked by its defaultChecked', { defaultChecked: true }, ['two']],
		['an empty list when no checkbox is checked', undefined, []]
	];

	for (const [named, two, value] of starts) {
		it(`takes ${named} into an unset binding`, async () => {
			await render(CheckboxGroupBound, { checkboxes: two ? { two } : {} });
			await expectBound(value);
		});
	}

	it('leaves its checkboxes as Primer does while it holds only a value it took itself', async () => {
		const { rerender } = await render(CheckboxGroupBound, {
			checkboxes: { one: { checked: true } }
		});
		await userEvent.click(box('two'));
		await expectBound(['one', 'two']);
		await rerender({ checkboxes: { one: { checked: false } } });
		await expectChecked('two');
	});

	it('checks its checkboxes once the app gives it a value, after taking one itself', async () => {
		await render(CheckboxGroupBound, {});
		await userEvent.click(box('two'));
		await expectBound(['two']);
		await press('Set three');
		await expectChecked('three');
	});

	it('lists a mixed checkbox once, however often it is clicked while its prop keeps it mixed', async () => {
		const { rerender } = await render(CheckboxGroupBound, {
			start: [],
			checkboxes: { two: { indeterminate: true } }
		});
		await userEvent.click(box('two'));
		await userEvent.click(box('two'));
		await expectBound(['two']);
		await expect.element(box('two')).toHaveProperty('checked', false);
		await expect.element(box('two')).toHaveAttribute('aria-checked', 'mixed');
		await rerender({ start: [], checkboxes: { two: { indeterminate: false } } });
		await expectChecked('two');
	});

	it('checks a checkbox without a value by the value the browser gives it, "on"', async () => {
		await render(CheckboxGroupBound, { start: [], checkboxes: { two: { value: undefined } } });
		await userEvent.click(box('two'));
		await expectBound(['on']);
		await expectChecked('two');
	});

	const resets: [string, string[] | undefined, string[]][] = [
		['while it checks its checkboxes', ['three'], ['three', 'two']],
		['while it leaves them as they are', undefined, ['one', 'two']]
	];

	for (const [named, start, clicked] of resets) {
		it(`hands the binding the checkboxes a form's reset leaves checked, ${named}`, async () => {
			const { container } = await render(CheckboxGroupBound, {
				start,
				checkboxes: { one: { defaultChecked: true } }
			});
			const form = document.createElement('form');
			container.before(form);
			form.append(container);
			try {
				await userEvent.click(box('two'));
				await expectBound(clicked);
				form.reset();
				await expectBound(['one']);
				await expectChecked('one');
			} finally {
				form.after(container);
				form.remove();
			}
		});
	}
});
