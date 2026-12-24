// @primer/react 38.50.0's own tests (packages/react/src/RadioGroup/RadioGroup.test.tsx), case by
// case, and tests of the markup and stylesheet, which Primer checks by screenshot. Like Primer's
// tests, these draw each radio in a FormControl.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { hydrate, unmount } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	withSortedAttributes
} from '../../testing/RadioGroupMarkup.js';
import serverMarkup from '../../testing/RadioGroupBound.server.txt?raw';
import type { RadioProps } from '../Radio/types.js';
import Grouped from './Grouped.test.svelte';
import RadioGroupBound from './RadioGroupBound.test.svelte';
import { RadioGroup } from './index.js';

type GroupedProps = Parameters<typeof Grouped>[1];

const warning =
	'A choice group must be labelled using a `CheckboxOrRadioGroup.Label` child, or by passing `aria-labelledby` to the CheckboxOrRadioGroup component.';

const choices = [
	{ value: 'one', labelText: 'Choice one' },
	{ value: 'two', labelText: 'Choice two' },
	{ value: 'three', labelText: 'Choice three' }
];

async function draw(props: GroupedProps) {
	const drawn = await render(Grouped, props);
	const root = drawn.container.firstElementChild;
	if (!(root instanceof HTMLElement)) throw new Error('No RadioGroup drawn');
	const find = (selector: string) => {
		const found = root.querySelector(selector);
		if (!(found instanceof HTMLElement)) throw new Error(`Nothing drawn matches ${selector}`);
		return found;
	};
	return { ...drawn, root, find };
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

function pageStyle(css: string, where: 'first' | 'last' = 'last') {
	const style = document.createElement('style');
	style.id = 'page-style';
	style.textContent = css;
	if (where === 'first') document.head.prepend(style);
	else document.head.append(style);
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

describe('RadioGroup', () => {
	it('renders with the custom className', async () => {
		await draw({ name: 'choices', class: 'test-class', label: { text: 'Choices' } });
		const groups = document.getElementsByClassName('GroupFieldset');
		expect(groups).toHaveLength(1);
		expect(groups[0]).toHaveClass('test-class');
	});

	it('renders the caption with the custom className', async () => {
		await render(RadioGroup.Caption, { class: 'test-class' });
		const captions = document.getElementsByClassName('CheckboxOrRadioGroupCaption');
		expect(captions).toHaveLength(1);
		expect(captions[0]).toHaveClass('test-class');
	});

	it('renders the label with the custom className', async () => {
		await render(RadioGroup.Label, { class: 'test-class' });
		const labels = document.getElementsByClassName('RadioGroupLabel');
		expect(labels).toHaveLength(1);
		expect(labels[0]).toHaveClass('test-class');
	});

	it('renders data-component attributes', async () => {
		await draw({
			name: 'choices',
			label: { text: 'Choices' },
			caption: { text: 'Pick one' },
			validation: { text: 'Selection required', variant: 'error' },
			radios: [{ value: 'one', labelText: 'Choice one' }]
		});

		await expect.element(page.getByRole('group')).toHaveAttribute('data-component', 'RadioGroup');
		await expect
			.element(page.getByText('Choices', { exact: true }))
			.toHaveAttribute('data-component', 'RadioGroup.Label');
		await expect
			.element(page.getByText('Pick one', { exact: true }))
			.toHaveAttribute('data-component', 'RadioGroup.Caption');
		await expect
			.element(document.querySelector<HTMLElement>('[data-component="RadioGroup.Validation"]'))
			.toHaveTextContent('Selection required');
	});

	it('renders a disabled group of inputs', async () => {
		await draw({ name: 'choices', disabled: true, label: { text: 'Choices' }, radios: choices });
		const radioInputs = page.getByRole('radio').elements();
		const fieldset = page.getByRole('group');

		expect(radioInputs).toHaveLength(3);
		for (const radioInput of radioInputs) {
			await expect.element(radioInput).toBeDisabled();
		}

		// Vitest's toBeDisabled counts only a button, input, select, textarea, option or optgroup as
		// disabled by its own attribute, so the fieldset is checked by :disabled.
		expect(fieldset.element().matches(':disabled')).toBe(true);
	});

	it('renders a required group of inputs', async () => {
		await draw({ name: 'choices', required: true, label: { text: 'Choices' }, radios: choices });
		const requiredIndicator = page.getByTitle('required field');

		await expect.element(requiredIndicator).toBeInTheDocument();
	});

	it('calls onChange handlers passed to RadioGroup and Radio', async () => {
		const handleParentChange = vi.fn();
		const handleRadioChange = vi.fn();
		await draw({
			name: 'choices',
			onchange: handleParentChange,
			label: { text: 'Choices' },
			radios: [{ ...choices[0], onchange: handleRadioChange }, choices[1], choices[2]]
		});
		const checkbox = page.getByLabelText('Choice one');

		expect(handleParentChange).not.toHaveBeenCalled();
		expect(handleRadioChange).not.toHaveBeenCalled();
		await userEvent.click(checkbox);
		expect(handleParentChange).toHaveBeenCalled();
		expect(handleRadioChange).toHaveBeenCalled();
	});

	it('calls onChange handler on RadioGroup with selected value', async () => {
		const handleParentChange = vi.fn();
		await draw({
			name: 'choices',
			onchange: handleParentChange,
			label: { text: 'Choices' },
			radios: choices
		});

		const checkbox = page.getByLabelText('Choice one');

		expect(handleParentChange).not.toHaveBeenCalled();
		await userEvent.click(checkbox);
		expect(handleParentChange).toHaveBeenCalledWith(
			'one',
			expect.objectContaining({
				target: expect.objectContaining({
					value: 'one'
				}) as unknown
			})
		);
	});
});

describe("RadioGroup, beyond Primer's tests", () => {
	const shapes: Record<keyof typeof primerMarkup, GroupedProps> = {
		labelled: { name: 'g', id: 'g', label: { text: 'Size' }, child: true },
		hiddenLabel: { name: 'g', id: 'g', label: { text: 'Size', visuallyHidden: true }, child: true },
		everything: {
			name: 'g',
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
			name: 'g',
			id: 'g',
			label: { text: 'Size' },
			validation: { text: 'Good', variant: 'success' },
			child: true
		},
		unlabelled: {
			name: 'g',
			id: 'g',
			'aria-labelledby': 'ext',
			required: true,
			caption: { text: 'Pick one' },
			validation: { text: 'Wrong', variant: 'error' },
			child: true
		},
		bare: { name: 'g', id: 'g', 'aria-labelledby': 'ext', child: true }
	};

	for (const [shape, props] of Object.entries(shapes)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const { container } = await draw(props);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
		});
	}

	it('names its radios with its name', async () => {
		await draw({ name: 'size', label: { text: 'Size' }, radios: choices });
		for (const radio of page.getByRole('radio').elements()) {
			expect(radio).toHaveAttribute('name', 'size');
		}
	});

	it("doesn't call anything when a radio is chosen and it has no onchange", async () => {
		await draw({ name: 'size', label: { text: 'Size' }, radios: choices });
		await userEvent.click(page.getByLabelText('Choice two'));
		await expect.element(page.getByLabelText('Choice two')).toBeChecked();
	});

	it('passes each newly chosen value to onchange', async () => {
		const onchange = vi.fn<(selected: string | null) => void>();
		await draw({ name: 'size', onchange, label: { text: 'Size' }, radios: choices });
		await userEvent.click(page.getByLabelText('Choice two'));
		await userEvent.click(page.getByLabelText('Choice three'));
		expect(onchange.mock.calls.map(([selected]) => selected)).toEqual(['two', 'three']);
	});

	it('is a group named by its legend', async () => {
		await draw({ name: 'size', label: { text: 'Size' }, radios: choices });
		await expect.element(page.getByRole('group', { name: 'Size' })).toBeInTheDocument();
	});

	it('copies its validation message into its legend, and hides the one under it there', async () => {
		const { find } = await draw({
			name: 'size',
			label: { text: 'Size' },
			validation: { text: 'Choose a size', variant: 'error' }
		});
		expect(find('legend')).toHaveTextContent('SizeChoose a size');
		expect(
			find('[data-component="RadioGroup.Validation"]').closest('[aria-hidden]')
		).toHaveAttribute('aria-hidden', 'true');
	});

	it('without a legend, is a group described by its validation message, caption and requirement', async () => {
		const { find } = await draw({
			name: 'size',
			'aria-labelledby': 'size-heading',
			required: true,
			caption: { text: 'Pick one' },
			validation: { text: 'Choose a size', variant: 'error' },
			radios: choices
		});
		const group = page.getByRole('group');
		await expect.element(group).toHaveAttribute('aria-labelledby', 'size-heading');
		const described = group
			.element()
			.getAttribute('aria-describedby')!
			.split(' ')
			.map((id) => document.getElementById(id)?.textContent);
		expect(described).toEqual(['Choose a size', 'Pick one', 'Required']);
		expect(
			find('[data-component="RadioGroup.Validation"]').closest('[aria-hidden]')
		).toHaveAttribute('aria-hidden', 'false');
	});

	it('names its parts by a group it makes up an id for when given none', async () => {
		const { find } = await draw({
			name: 'size',
			'aria-labelledby': 'size-heading',
			caption: { text: 'Pick one' }
		});
		const id = find('[data-component="RadioGroup.Caption"]').id;
		expect(id).toMatch(/.-caption$/);
		expect(find('[role="group"]')).toHaveAttribute('aria-describedby', id);
	});

	it('draws its parts as Primer does outside a group', async () => {
		await render(RadioGroup.Label, {});
		await render(RadioGroup.Caption, {});
		await render(RadioGroup.Validation, { variant: 'error' });
		const label = document.querySelector('.RadioGroupLabel')!;
		expect(label).not.toHaveAttribute('data-component');
		expect(label).not.toHaveAttribute('title');
		const caption = document.querySelector('.CheckboxOrRadioGroupCaption')!;
		expect(caption).not.toHaveAttribute('data-component');
		expect(caption).not.toHaveAttribute('id');
		const validation = document.querySelector('.InputValidation')!;
		expect(validation).not.toHaveAttribute('data-component');
		expect(validation.querySelector('.ValidationText')).toHaveAttribute('id', '');
	});

	it('follows its props as they change', async () => {
		const props: GroupedProps = {
			name: 'size',
			label: { text: 'Size' },
			caption: { text: 'Pick one' },
			radios: choices
		};
		const { find, rerender } = await draw(props);
		expect(find('fieldset').matches(':disabled')).toBe(false);
		expect(find('.RadioGroupLabel')).not.toHaveAttribute('title');

		await rerender({ ...props, disabled: true, required: true, name: 'shape' });
		expect(find('fieldset').matches(':disabled')).toBe(true);
		expect(find('.RadioGroupLabel')).toHaveAttribute('data-label-disabled', '');
		expect(find('.RadioGroupLabel')).toHaveAttribute('title', 'required field');
		expect(find('legend')).toHaveTextContent('Size*, requiredPick one');
		for (const radio of page.getByRole('radio').elements()) {
			expect(radio).toHaveAttribute('name', 'shape');
		}

		await rerender({ ...props, id: 'mine' });
		expect(find('.CheckboxOrRadioGroupCaption')).toHaveAttribute('id', 'mine-caption');
	});

	it('warns when it has neither a label nor aria-labelledby', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await draw({ name: 'size', radios: choices });
		expect(warn).toHaveBeenCalledExactlyOnceWith(warning);
		warn.mockRestore();
	});

	it("doesn't warn when it is labelled by aria-labelledby", async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await draw({ name: 'size', 'aria-labelledby': 'size-heading', radios: choices });
		expect(warn).not.toHaveBeenCalled();
		warn.mockRestore();
	});

	describe('styles', () => {
		it('draws its fieldset and legend without their own spacing or border', async () => {
			const { find } = await draw({ name: 'size', label: { text: 'Size' }, radios: choices });
			const fieldset = getComputedStyle(find('fieldset'));
			for (const side of ['top', 'right', 'bottom', 'left']) {
				expect(fieldset.getPropertyValue(`padding-${side}`)).toBe('0px');
				expect(fieldset.getPropertyValue(`margin-${side}`)).toBe('0px');
				expect(fieldset.getPropertyValue(`border-${side}-style`)).toBe('none');
			}
			const legend = getComputedStyle(find('legend'));
			for (const side of ['top', 'right', 'bottom', 'left']) {
				expect(legend.getPropertyValue(`padding-${side}`)).toBe('0px');
			}
		});

		it('spaces a visible label from the inputs, and not a hidden one', async () => {
			const visible = await draw({ name: 'size', label: { text: 'Size' }, radios: choices });
			expect(getComputedStyle(visible.find('legend')).marginBottom).toBe(
				token('--base-size-8', 'margin-bottom')
			);
			await visible.unmount();
			const hidden = await draw({
				name: 'size',
				label: { text: 'Size', visuallyHidden: true },
				radios: choices
			});
			expect(getComputedStyle(hidden.find('legend')).marginBottom).toBe('0px');
		});

		it('spaces itself from its validation message', async () => {
			const plain = await draw({ name: 'size', label: { text: 'Size' }, radios: choices });
			expect(getComputedStyle(plain.find('fieldset')).marginBottom).toBe('0px');
			await plain.unmount();
			const validated = await draw({
				name: 'size',
				label: { text: 'Size' },
				validation: { text: 'Choose a size', variant: 'error' },
				radios: choices
			});
			expect(getComputedStyle(validated.find('fieldset')).marginBottom).toBe(
				token('--base-size-8', 'margin-bottom')
			);
		});

		it('sets its label on a line of its own, in the body size, semibold', async () => {
			const { root, find } = await draw({ name: 'size', label: { text: 'Size' } });
			root.style.cssText = 'font-size: 40px; font-weight: 100; color: rgb(1, 2, 3)';
			const label = getComputedStyle(find('.RadioGroupLabel'));
			expect(label.display).toBe('block');
			expect(label.fontSize).toBe(token('--text-body-size-medium', 'font-size'));
			expect(label.fontWeight).toBe(token('--base-text-weight-semibold', 'font-weight'));
			expect(label.color).toBe('rgb(1, 2, 3)');
		});

		it('mutes its label when it is disabled', async () => {
			const { find } = await draw({ name: 'size', disabled: true, label: { text: 'Size' } });
			expect(getComputedStyle(find('.RadioGroupLabel')).color).toBe(
				token('--fgColor-muted', 'color')
			);
		});

		it('hides a visually hidden label from sight only', async () => {
			const { find } = await draw({ name: 'size', label: { text: 'Size', visuallyHidden: true } });
			const label = getComputedStyle(find('.RadioGroupLabel'));
			expect(label.position).toBe('absolute');
			expect(label.width).toBe('1px');
			expect(label.height).toBe('1px');
			expect(label.overflow).toBe('hidden');
			expect(label.clip).toBe('rect(0px, 0px, 0px, 0px)');
			await expect.element(page.getByRole('group', { name: 'Size' })).toBeInTheDocument();
		});

		it("marks a required group's label with an asterisk, set apart from it", async () => {
			const { find } = await draw({ name: 'size', required: true, label: { text: 'Size' } });
			const stack = find('.RadioGroupLabel > [data-component="Stack"]');
			expect(getComputedStyle(stack).flexDirection).toBe('row');
			expect(stack.lastElementChild).toHaveTextContent('*');
			expect(getComputedStyle(find('.GroupLabelChildren')).marginRight).toBe(
				token('--base-size-8', 'margin-right')
			);
		});

		for (const labelled of [true, false]) {
			it(`sets its caption in the body size, muted${labelled ? ', in its legend' : ''}`, async () => {
				const { root, find } = await draw({
					name: 'size',
					label: labelled ? { text: 'Size' } : undefined,
					'aria-labelledby': labelled ? undefined : 'size-heading',
					caption: { text: 'Pick one' }
				});
				root.style.fontSize = '40px';
				const caption = getComputedStyle(find('.CheckboxOrRadioGroupCaption'));
				expect(caption.fontSize).toBe(token('--text-body-size-medium', 'font-size'));
				expect(caption.color).toBe(token('--fgColor-muted', 'color'));
			});
		}

		it('stacks its inputs in a column, spaced apart', async () => {
			const { find } = await draw({ name: 'size', label: { text: 'Size' }, radios: choices });
			const body = find('.Body');
			const style = getComputedStyle(body);
			expect(style.display).toBe('flex');
			expect(style.flexDirection).toBe('column');
			expect(style.listStyleType).toBe('none');
			expect(style.paddingLeft).toBe('0px');
			expect(style.marginTop).toBe('0px');
			const [first, ...rest] = body.children;
			expect(getComputedStyle(first).marginTop).toBe('0px');
			for (const next of rest) {
				expect(getComputedStyle(next).marginTop).toBe(token('--base-size-8', 'margin-top'));
			}
		});

		it("sets its body's spacing over the app's own styles for divs", async () => {
			pageStyle('div { padding: 20px; margin: 20px; }');
			const { find } = await draw({ name: 'size', label: { text: 'Size' }, radios: choices });
			const body = getComputedStyle(find('.Body'));
			for (const side of ['top', 'right', 'bottom', 'left']) {
				expect(body.getPropertyValue(`padding-${side}`)).toBe('0px');
				expect(body.getPropertyValue(`margin-${side}`)).toBe('0px');
			}
		});

		it("isn't outranked by one class of the app's own", async () => {
			pageStyle(
				'.mine { margin: 20px; border: 2px solid; } .theirs { padding: 20px; margin: 20px; }'
			);
			const { find } = await draw({
				name: 'size',
				class: 'mine',
				label: { text: 'Size' },
				radios: choices.map((radio) => ({ ...radio, class: 'theirs' }))
			});
			expect(getComputedStyle(find('fieldset')).marginTop).toBe('0px');
			expect(getComputedStyle(find('fieldset')).borderTopStyle).toBe('none');
		});

		it("is outranked by one class of the app's own on its label and caption, declared later, as Primer is", async () => {
			pageStyle('.lab { display: inline; } .cap { color: rgb(1, 2, 3); }');
			const { find } = await draw({
				name: 'size',
				label: { text: 'Size', class: 'lab' },
				caption: { text: 'Pick one', class: 'cap' }
			});
			expect(getComputedStyle(find('.RadioGroupLabel')).display).toBe('inline');
			expect(getComputedStyle(find('.CheckboxOrRadioGroupCaption')).color).toBe('rgb(1, 2, 3)');
		});

		it("outranks one class of the app's own on its label and caption, declared earlier, as Primer does", async () => {
			pageStyle('.lab { display: inline; } .cap { color: rgb(1, 2, 3); }', 'first');
			const { find } = await draw({
				name: 'size',
				label: { text: 'Size', class: 'lab' },
				caption: { text: 'Pick one', class: 'cap' }
			});
			expect(getComputedStyle(find('.RadioGroupLabel')).display).toBe('block');
			expect(getComputedStyle(find('.CheckboxOrRadioGroupCaption')).color).toBe(
				token('--fgColor-muted', 'color')
			);
		});

		it("doesn't style an app's own elements by its label's and caption's class names", async () => {
			const { container } = await draw({ name: 'size', label: { text: 'Size' } });
			const own = document.createElement('div');
			own.innerHTML =
				'<span class="RadioGroupLabel">Mine</span><span class="CheckboxOrRadioGroupCaption">Mine</span>';
			container.append(own);
			expect(getComputedStyle(own.firstElementChild!).display).toBe('inline');
			expect(getComputedStyle(own.lastElementChild!).color).not.toBe(
				token('--fgColor-muted', 'color')
			);
		});
	});

	it.runIf(server.browser === 'chromium')(
		'shows its validation message without moving it when the reader asks for less motion',
		async () => {
			await cdp().send('Emulation.setEmulatedMedia', {
				features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
			});
			try {
				const { find } = await draw({
					name: 'size',
					label: { text: 'Size' },
					validation: { text: 'Choose a size', variant: 'error' }
				});
				expect(getComputedStyle(find('.Animation')).animationName).toBe('none');
			} finally {
				await cdp().send('Emulation.setEmulatedMedia', { features: [] });
			}
		}
	);
});

describe('RadioGroup, bound with bind:value', () => {
	const radio = (choice: string) => page.getByRole('radio', { name: `Choice ${choice}` });
	const bound = () => page.getByTestId('value');

	async function expectChecked(choice: string | null) {
		for (const other of ['one', 'two', 'three']) {
			const checked = other === choice;
			await expect.element(radio(other)).toHaveProperty('checked', checked);
			await expect.element(radio(other)).toHaveAttribute('aria-checked', String(checked));
		}
	}

	for (const start of [undefined, 'one']) {
		it(`hands each choice to the binding, starting ${start ?? 'unset'}`, async () => {
			await render(RadioGroupBound, { start });
			await userEvent.click(radio('two'));
			await expect.element(bound()).toHaveTextContent('"two"');
			await userEvent.click(radio('three'));
			await expect.element(bound()).toHaveTextContent('"three"');
		});
	}

	it('has the binding already changed when its onchange runs', async () => {
		await render(RadioGroupBound, { start: 'one' });
		await userEvent.click(radio('two'));
		await expect.element(page.getByTestId('seen')).toHaveTextContent('"two"');
	});

	it('checks the radio of the value the app gives it, and unchecks the rest', async () => {
		await render(RadioGroupBound, { start: 'one', radios: { two: { checked: true } } });
		await expectChecked('one');
		await page.getByRole('button', { name: 'Set three' }).click();
		await expectChecked('three');
		await page.getByRole('button', { name: 'Set none' }).click();
		await expectChecked(null);
	});

	it('leaves each radio to its own checked once the app takes its value away', async () => {
		await render(RadioGroupBound, { start: 'one', radios: { two: { checked: true } } });
		await expectChecked('one');
		await page.getByRole('button', { name: 'Unset' }).click();
		await expectChecked('two');
	});

	it('unchecks its radios once the app takes its value away, if none has a checked prop', async () => {
		await render(RadioGroupBound, { start: 'one' });
		await page.getByRole('button', { name: 'Unset' }).click();
		await expectChecked(null);
	});

	it('keeps checking its radios by its value through each choice', async () => {
		await render(RadioGroupBound, { start: 'one' });
		await userEvent.click(radio('two'));
		await expectChecked('two');
	});

	const starts: [string, Partial<RadioProps> | undefined, string][] = [
		['the radio checked by its checked prop', { checked: true }, '"two"'],
		['the radio checked by its defaultChecked', { defaultChecked: true }, '"two"'],
		['null when no radio is checked', undefined, 'null']
	];

	for (const [named, two, value] of starts) {
		it(`takes ${named} into an unset binding`, async () => {
			await render(RadioGroupBound, { radios: two ? { two } : {} });
			await expect.element(bound()).toHaveTextContent(value);
		});
	}

	it('leaves its radios as Primer does while it holds only a value it took itself', async () => {
		await render(RadioGroupBound, { radios: { one: { checked: true } } });
		await expect.element(bound()).toHaveTextContent('"one"');
		await userEvent.click(radio('two'));
		await expect.element(bound()).toHaveTextContent('"two"');
		await expect.element(radio('two')).toHaveProperty('checked', true);
		// Primer's Radio says it is checked only when its checked prop says so.
		await expect.element(radio('one')).toHaveAttribute('aria-checked', 'true');
		await expect.element(radio('two')).toHaveAttribute('aria-checked', 'false');
	});

	it('checks its radios once the app gives it a value, after taking one itself', async () => {
		await render(RadioGroupBound, {});
		await userEvent.click(radio('two'));
		await expect.element(bound()).toHaveTextContent('"two"');
		await page.getByRole('button', { name: 'Set three' }).click();
		await expectChecked('three');
	});

	// What the server draws for the value "one", hydrated after a radio is chosen, or none.
	const early: [string, string | undefined, string][] = [
		['takes a radio chosen before the page hydrates', 'two', 'two'],
		['stays on its value when none is chosen before the page hydrates', undefined, 'one']
	];

	for (const [named, chosen, value] of early) {
		it(named, async () => {
			const target = document.createElement('div');
			target.innerHTML = serverMarkup;
			document.body.append(target);
			if (chosen) await userEvent.click(radio(chosen));
			const drawn = target.querySelector('input');
			const app = hydrate(RadioGroupBound, { target, props: { start: 'one' } });
			try {
				await expect.element(bound()).toHaveTextContent(JSON.stringify(value));
				await expectChecked(value);
				expect(target.querySelector('input')).toBe(drawn);
				await page.getByRole('button', { name: 'Set three' }).click();
				await expectChecked('three');
			} finally {
				await unmount(app);
				target.remove();
			}
		});
	}

	it('goes by its value when it is drawn, not by a defaultChecked', async () => {
		await render(RadioGroupBound, { start: 'one', radios: { two: { defaultChecked: true } } });
		await expect.element(bound()).toHaveTextContent('"one"');
		await expectChecked('one');
	});

	const resets: [string, string | undefined, string | null][] = [
		['while it checks its radios', 'three', 'one'],
		['while it leaves them as they are', undefined, 'one']
	];

	for (const [named, start, value] of resets) {
		it(`hands the binding the radio a form's reset checks, ${named}`, async () => {
			const { container } = await render(RadioGroupBound, {
				start,
				radios: { one: { defaultChecked: true } }
			});
			const form = document.createElement('form');
			container.before(form);
			form.append(container);
			try {
				await userEvent.click(radio('two'));
				await expect.element(bound()).toHaveTextContent('"two"');
				form.reset();
				await expect.element(bound()).toHaveTextContent(JSON.stringify(value));
				await expect.element(radio('one')).toHaveProperty('checked', true);
				await expect.element(radio('two')).toHaveProperty('checked', false);
			} finally {
				form.after(container);
				form.remove();
			}
		});
	}
});
