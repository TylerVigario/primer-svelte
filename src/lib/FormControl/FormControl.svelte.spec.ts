// @primer/react 38.50.0's own tests (packages/react/src/FormControl/__tests__/FormControl.test.tsx,
// FormControl.Validation.test.tsx and useFormControlForwardedProps.test.tsx), case by case, and
// tests of the markup, the warnings and the stylesheet, which Primer checks by screenshot.
//
// Primer's tests draw a TextInput where these draw a Select: the port has no TextInput yet. They
// leave out Primer's tests of inputs the port doesn't have (TextInputWithTokens, Autocomplete,
// Textarea and SelectPanel), and of parts wrapped in another component with Primer's `__SLOT__`
// marker, as the port takes its parts as snippets.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	formControls,
	primerMarkup,
	withSortedAttributes,
	type FormControlCase
} from '../../testing/FormControlMarkup.js';
import FormControls from './FormControls.test.svelte';
import Forwarded from './Forwarded.test.svelte';
import InGroup from './InGroup.test.svelte';
import { FormControl } from './index.js';

const LABEL_TEXT = 'Form control';
const CAPTION_TEXT = 'Hint text';
const ERROR_TEXT = 'This field is invalid';

const label = { text: LABEL_TEXT };
const select = { type: 'select' } as const;
const checkbox = { type: 'checkbox' } as const;

async function draw(props: FormControlCase & { text?: string }) {
	const drawn = await render(FormControls, props);
	const root = drawn.container.firstElementChild;
	if (!(root instanceof HTMLElement)) throw new Error('No FormControl drawn');
	return { ...drawn, root };
}

// Runs the drawing with console.warn or console.error caught, and gives back what each call wrote.
async function caught(level: 'warn' | 'error', drawing: () => Promise<unknown>) {
	const spy = vi.spyOn(console, level).mockImplementation(() => {});
	try {
		await drawing();
		return spy.mock.calls.map((args) => args.join(' '));
	} finally {
		spy.mockRestore();
	}
}

// What a value computes to here, on an element in a flex column.
function computed(property: string, value: string) {
	const column = document.createElement('div');
	column.style.setProperty('display', 'flex');
	column.style.setProperty('flex-direction', 'column');
	column.style.setProperty(property, value);
	document.body.append(column);
	const result = getComputedStyle(column).getPropertyValue(property);
	column.remove();
	return result;
}

// What a token computes to here, on an element with any other styles given.
function token(name: string, property: string) {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('span');
	probe.style.setProperty(property, `var(${name})`);
	document.body.append(probe);
	const value = getComputedStyle(probe).getPropertyValue(property);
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

describe('FormControl', () => {
	it('renders with the custom className', async () => {
		const { root } = await draw({ fc: { class: 'test-class' }, label, input: select });
		expect(root).toHaveClass('test-class');
		expect(root).toHaveClass('ControlVerticalLayout');
	});

	it('renders with the custom className in the horizontal layout', async () => {
		const { root } = await draw({
			fc: { class: 'test-class', layout: 'horizontal' },
			label,
			input: select
		});
		expect(root).toHaveClass('test-class');
		expect(root).toHaveClass('ControlHorizontalLayout');
	});

	it('renders FormControl.Caption with the custom className', async () => {
		await render(FormControl.Caption, { class: 'test-class' });
		const captions = document.getElementsByClassName('Caption');
		expect(captions).toHaveLength(1);
		expect(captions[0]).toHaveClass('test-class');
	});

	it('renders FormControl.Label with the custom className', async () => {
		await render(FormControl.Label, { class: 'test-class' });
		const labels = document.getElementsByClassName('Label');
		expect(labels).toHaveLength(1);
		expect(labels[0]).toHaveClass('test-class');
	});

	it('renders FormControl.Validation with the custom className', async () => {
		await render(FormControl.Validation, { class: 'test-class', variant: 'error' });
		const messages = document.getElementsByClassName('InputValidation');
		expect(messages).toHaveLength(1);
		expect(messages[0]).toHaveClass('test-class');
	});

	it('renders data-component attributes (vertical, non-choice input)', async () => {
		const { container } = await draw({
			fc: { id: 'test-id' },
			label,
			input: { type: 'select', props: { validationStatus: 'error' } },
			caption: { text: CAPTION_TEXT },
			validation: { text: ERROR_TEXT, variant: 'error' }
		});

		await expect
			.element(container.querySelector<HTMLElement>(':scope > :first-child'))
			.toHaveAttribute('data-component', 'FormControl');
		await expect
			.element(page.getByText(LABEL_TEXT, { exact: true }))
			.toHaveAttribute('data-component', 'FormControl.Label');
		await expect
			.element(page.getByText(CAPTION_TEXT, { exact: true }))
			.toHaveAttribute('data-component', 'FormControl.Caption');

		const validation = container.querySelector<HTMLElement>(
			'[data-component="FormControl.Validation"]'
		);
		await expect.element(validation).toHaveTextContent(ERROR_TEXT);
	});

	it('renders data-component attributes (choice input)', async () => {
		const { container } = await draw({
			fc: { id: 'test-id-choice', layout: 'horizontal' },
			label,
			input: checkbox,
			leadingVisual: true
		});

		await expect
			.element(container.querySelector<HTMLElement>(':scope > :first-child'))
			.toHaveAttribute('data-component', 'FormControl');
		await expect
			.element(page.getByText(LABEL_TEXT, { exact: true }))
			.toHaveAttribute('data-component', 'FormControl.Label');

		const leadingVisual = container.querySelector<HTMLElement>(
			'[data-component="FormControl.LeadingVisual"]'
		);
		await expect.element(leadingVisual).toBeInTheDocument();
	});

	describe('vertically stacked layout (default)', () => {
		describe('rendering', () => {
			it('renders with a hidden label', async () => {
				await draw({ label, input: select });

				const input = page.getByLabelText(LABEL_TEXT, { exact: true });
				const labelElement = page.getByText(LABEL_TEXT, { exact: true });

				await expect.element(input).toBeInTheDocument();
				await expect.element(labelElement).toBeInTheDocument();
			});

			it('renders with a custom ID', async () => {
				await draw({ fc: { id: 'customId' }, label, input: select });

				const input = page.getByLabelText(LABEL_TEXT, { exact: true });

				await expect.element(input).toHaveAttribute('id', 'customId');
			});

			it('renders as disabled', async () => {
				await draw({ fc: { disabled: true }, label, input: select });

				const input = page.getByLabelText(LABEL_TEXT, { exact: true });

				await expect.element(input).toHaveAttribute('disabled');
			});

			// Primer's TextInput marks itself aria-required; a select is required by its attribute.
			it('renders as required', async () => {
				await draw({ fc: { required: true }, label, input: select });

				const input = page.getByRole('combobox');

				await expect.element(input).toBeRequired();
			});

			it('renders with a caption', async () => {
				await draw({ label, input: select, caption: { text: CAPTION_TEXT } });

				const caption = page.getByText(CAPTION_TEXT, { exact: true });

				await expect.element(caption).toBeInTheDocument();
			});

			// Primer's test of this name gives the message the error variant.
			it('renders with a successful validation message', async () => {
				await draw({
					label,
					input: { type: 'select', props: { validationStatus: 'error' } },
					validation: { text: ERROR_TEXT, variant: 'error' }
				});

				const validationMessage = page.getByText(ERROR_TEXT, { exact: true });

				await expect.element(validationMessage).toBeInTheDocument();
			});

			it('renders with an error validation message', async () => {
				await draw({
					label,
					input: { type: 'select', props: { validationStatus: 'error' } },
					validation: { text: ERROR_TEXT, variant: 'error' }
				});

				const validationMessage = page.getByText(ERROR_TEXT, { exact: true });

				await expect.element(validationMessage).toBeInTheDocument();
			});

			it('renders with the input as a Select', async () => {
				await draw({ label, input: select });

				const input = page.getByLabelText(LABEL_TEXT, { exact: true });
				const labelElement = page.getByText(LABEL_TEXT, { exact: true });

				await expect.element(input).toBeInTheDocument();
				await expect.element(labelElement).toBeInTheDocument();
			});

			it('passes through props on the label element', async () => {
				await draw({ label: { ...label, 'data-testid': 'some-test-id' }, input: select });

				const input = page.getByLabelText(LABEL_TEXT, { exact: true });
				const labelElement = page.getByText(LABEL_TEXT, { exact: true });

				await expect.element(input).toBeInTheDocument();
				await expect.element(labelElement).toBeInTheDocument();
				await expect.element(labelElement).toHaveAttribute('data-testid', 'some-test-id');
			});
		});

		describe('ARIA attributes', () => {
			it('associates the label with the input', async () => {
				await draw({ label, input: select });

				const inputNode = page.getByLabelText(LABEL_TEXT, { exact: true });
				await expect.element(inputNode).toBeInTheDocument();
			});

			it('associates caption text with the input', async () => {
				const fieldId = 'captionedInput';
				await draw({ fc: { id: fieldId }, label, input: select, caption: { text: CAPTION_TEXT } });

				const inputNode = page.getByLabelText(LABEL_TEXT, { exact: true });
				const captionNode = page.getByText(CAPTION_TEXT, { exact: true });

				await expect.element(captionNode).toHaveAttribute('id', `${fieldId}-caption`);
				await expect.element(inputNode).toHaveAttribute('aria-describedby', `${fieldId}-caption`);
			});

			it('associates validation text with the input', async () => {
				const fieldId = 'validatedInput';
				await draw({
					fc: { id: fieldId },
					label,
					input: { type: 'select', props: { validationStatus: 'error' } },
					validation: { text: ERROR_TEXT, variant: 'error' }
				});

				const inputNode = page.getByLabelText(LABEL_TEXT, { exact: true });
				const validationNode = page.getByText(ERROR_TEXT, { exact: true });

				await expect.element(validationNode).toHaveAttribute('id', `${fieldId}-validationMessage`);
				await expect
					.element(inputNode)
					.toHaveAttribute('aria-describedby', `${fieldId}-validationMessage`);
			});
		});

		describe('warnings', () => {
			it('should log an error if a user does not pass a label', async () => {
				const errors = await caught('error', () =>
					draw({ input: select, caption: { text: CAPTION_TEXT } })
				);

				expect(errors).toHaveLength(1);
			});

			it('should warn users if they try to render a leading visual when using variant="stack"', async () => {
				const warnings = await caught('warn', () =>
					draw({ label: { text: 'Name' }, input: select, leadingVisual: true })
				);

				expect(warnings).toHaveLength(1);
			});

			it('should warn users if they pass an id directly to the input', async () => {
				const warnings = await caught('warn', () =>
					draw({
						label,
						input: { type: 'select', props: { id: 'testId' } },
						caption: { text: CAPTION_TEXT }
					})
				);

				expect(warnings).toHaveLength(1);
			});

			it('should warn users if they pass a `disabled` prop directly to the input', async () => {
				const warnings = await caught('warn', () =>
					draw({
						label,
						input: { type: 'select', props: { disabled: true } },
						caption: { text: CAPTION_TEXT }
					})
				);

				expect(warnings).toHaveLength(1);
			});

			it('should warn users if they pass a `required` prop directly to the input', async () => {
				const warnings = await caught('warn', () =>
					draw({
						label,
						input: { type: 'select', props: { required: true } },
						caption: { text: CAPTION_TEXT }
					})
				);

				expect(warnings).toHaveLength(1);
			});
		});
	});

	describe('checkbox and radio layout', () => {
		describe('rendering', () => {
			it('renders with a LeadingVisual', async () => {
				await draw({ fc: { layout: 'horizontal' }, label, input: checkbox, leadingVisual: true });

				await expect
					.element(page.getByLabelText('Icon label', { exact: true }))
					.toBeInTheDocument();
			});
		});

		describe('warnings', () => {
			it('should warn users if they try to render a validation message when using a checkbox or radio', async () => {
				const warnings = await caught('warn', () =>
					draw({
						fc: { layout: 'horizontal' },
						label,
						input: checkbox,
						validation: { text: 'Some error', variant: 'error' },
						caption: { text: CAPTION_TEXT }
					})
				);

				expect(warnings.length).toBeGreaterThan(0);
			});

			it('should warn users if they pass `required` to a radio', async () => {
				const warnings = await caught('warn', () =>
					draw({
						fc: { layout: 'horizontal', required: true },
						label,
						input: { type: 'radio', props: { value: 'radio', name: 'radio', required: true } },
						caption: { text: CAPTION_TEXT }
					})
				);

				expect(warnings.length).toBeGreaterThan(0);
			});

			it('should allow required prop to individual checkbox', async () => {
				await draw({
					fc: { layout: 'horizontal', required: true },
					label,
					input: checkbox,
					caption: { text: CAPTION_TEXT }
				});

				await expect.element(page.getByRole('checkbox')).toBeRequired();
			});

			it('should not add required prop to individual radio', async () => {
				await draw({
					fc: { layout: 'horizontal', required: true },
					label,
					input: { type: 'radio', props: { value: 'radio', name: 'radio' } },
					caption: { text: CAPTION_TEXT }
				});

				await expect.element(page.getByRole('radio')).not.toBeRequired();
			});

			it('should allow required prop on checkbox if part of CheckboxGroup', async () => {
				await render(InGroup);

				await expect.element(page.getByTestId('checkbox-1')).toBeRequired();
				await expect.element(page.getByTestId('checkbox-2')).not.toBeRequired();
			});
		});
	});

	describe('horizontal layout', () => {
		it('renders only one input when layout is horizontal with a non-choice input', async () => {
			await draw({ fc: { layout: 'horizontal' }, label, input: select });

			expect(page.getByRole('combobox').all()).toHaveLength(1);
		});
	});
});

describe('useFormControlForwardedProps', () => {
	describe('when used outside FormControl', () => {
		it('returns empty object when no props object passed', async () => {
			const calls: Record<string, unknown>[] = [];
			await render(Forwarded, {
				bare: true,
				external: {},
				onforwarded: (p: Record<string, unknown>) => calls.push(p)
			});

			expect(calls[0]).toEqual({});
		});

		it('returns passed props object instance when passed', async () => {
			const props = { id: 'test-id' };
			const calls: Record<string, unknown>[] = [];
			await render(Forwarded, {
				bare: true,
				external: props,
				onforwarded: (p: Record<string, unknown>) => calls.push(p)
			});

			expect(calls[0]).toBe(props);
		});
	});

	it('provides context value when no props object is passed', async () => {
		const id = 'test-id';
		const calls: Record<string, unknown>[] = [];
		await render(Forwarded, {
			fc: { id, disabled: true, required: true },
			external: {},
			onforwarded: (p: Record<string, unknown>) => calls.push(p)
		});

		expect(calls[0].disabled).toBe(true);
		expect(calls[0].id).toBe(id);
		expect(calls[0].required).toBe(true);
	});

	it('merges with props object, overriding to prioritize props when conflicting', async () => {
		const props = { id: 'override-id', xyz: 'someValue' };
		const calls: Record<string, unknown>[] = [];
		await render(Forwarded, {
			fc: { id: 'form-control-id', disabled: true },
			external: props,
			onforwarded: (p: Record<string, unknown>) => calls.push(p)
		});

		expect(calls[0].disabled).toBe(true);
		expect(calls[0].id).toBe(props.id);
		expect(calls[0].required).toBeFalsy();
		expect(calls[0].xyz).toBe(props.xyz);
	});
});

describe("FormControl, beyond Primer's tests", () => {
	// Each style attribute as the browser writes it back, which Svelte sets through the DOM.
	function withStylesWrittenBack(markup: string) {
		const template = document.createElement('template');
		template.innerHTML = markup;
		for (const element of template.content.querySelectorAll<HTMLElement>('[style]'))
			element.setAttribute('style', element.style.cssText);
		return template.innerHTML;
	}

	// Primer's server markup as its Checkbox leaves it once drawn in the browser, where an effect
	// sets its aria-checked, as the port's does.
	function asMounted(markup: string) {
		return markup.replace(/<input type="checkbox"/g, '<input type="checkbox" aria-checked="false"');
	}

	// Primer's markup with the input described by its caption's and message's own ids, as the port's
	// is once drawn in the browser, where Primer's points at the ids derived from the FormControl's.
	function describedByOwnIds(markup: string) {
		const derived = 'aria-describedby="f-validationMessage f-caption"';
		expect(markup.split(derived)).toHaveLength(2);
		return markup.replace(derived, 'aria-describedby="val cap"');
	}

	for (const [shape, props] of Object.entries(formControls)) {
		it(`draws Primer's markup, but for its departure: ${shape}`, async () => {
			const { container } = await draw(props);
			let primer = asMounted(asPorted(primerMarkup[shape as keyof typeof primerMarkup]));
			if (shape === 'ownIds') primer = describedByOwnIds(primer);
			expect(withSortedAttributes(withStylesWrittenBack(asDrawn(container.innerHTML)))).toBe(
				withSortedAttributes(withStylesWrittenBack(primer))
			);
		});
	}

	it('labels a custom input that takes what it forwards, which follows the FormControl', async () => {
		const { rerender } = await render(Forwarded, { fc: { id: 'own' }, external: {} });
		await expect
			.element(page.getByLabelText('Label', { exact: true }))
			.toHaveAttribute('id', 'own');
		// The label's text gains the required mark, so the input is found by its role from here.
		const input = page.getByRole('textbox');
		await expect.element(input).not.toBeRequired();
		await expect.element(input).not.toHaveAttribute('aria-describedby');
		await rerender({ fc: { id: 'own', required: true, disabled: true }, external: {} });
		await expect.element(input).toBeRequired();
		await expect.element(input).toBeDisabled();
	});

	it("hands its input the horizontal layout's props over the input's own, as Primer does", async () => {
		const warnings = await caught('warn', () =>
			draw({
				fc: { id: 'c', layout: 'horizontal' },
				label,
				input: { type: 'checkbox', props: { id: 'mine', disabled: true, required: true } }
			})
		);
		expect(warnings).toHaveLength(3);
		const box = page.getByRole('checkbox');
		await expect.element(box).toHaveAttribute('id', 'c');
		await expect.element(box).not.toBeDisabled();
		await expect.element(box).not.toBeRequired();
	});

	it("leaves its input's own props over the vertical layout's, as Primer does", async () => {
		const warnings = await caught('warn', () =>
			draw({
				fc: { id: 'f', required: true },
				label,
				input: { type: 'select', props: { id: 'mine', required: false } }
			})
		);
		expect(warnings).toHaveLength(1);
		const field = page.getByRole('combobox');
		await expect.element(field).toHaveAttribute('id', 'mine');
		await expect.element(field).not.toBeRequired();
		await expect.element(field).toHaveAttribute('aria-describedby', '');
	});

	describe("its input's aria-describedby, which lists the input's own ids first, where Primer drops one set", () => {
		it("lists a checkbox's own ids, then the caption's, in the horizontal layout", async () => {
			const note = document.createElement('p');
			note.id = 'note';
			note.textContent = 'Note text';
			document.body.append(note);
			try {
				const props = {
					fc: { id: 'c', layout: 'horizontal' },
					label,
					input: { type: 'checkbox', props: { 'aria-describedby': 'note' } }
				} as const;
				const { rerender } = await draw({ ...props, caption: { text: CAPTION_TEXT } });
				const box = page.getByRole('checkbox');
				await expect.element(box).toHaveAttribute('aria-describedby', 'note c-caption');
				await expect.element(box).toHaveAccessibleDescription(`Note text ${CAPTION_TEXT}`);
				await rerender({ ...props, caption: undefined });
				await expect.element(box).toHaveAttribute('aria-describedby', 'note');
			} finally {
				note.remove();
			}
		});

		it("lists a select's own ids, then the message's and the caption's, once each, in the vertical layout", async () => {
			await draw({
				fc: { id: 'f' },
				label,
				input: {
					type: 'select',
					props: { validationStatus: 'error', 'aria-describedby': 'note  f-caption' }
				},
				validation: { text: ERROR_TEXT, variant: 'error' },
				caption: { text: CAPTION_TEXT }
			});
			await expect
				.element(page.getByRole('combobox'))
				.toHaveAttribute('aria-describedby', 'note f-caption f-validationMessage');
		});

		it("lists a custom input's own ids, then the caption's, through useFormControlForwardedProps", async () => {
			await render(Forwarded, {
				fc: { id: 'own' },
				captioned: true,
				external: { 'aria-describedby': 'note' }
			});
			await expect
				.element(page.getByRole('textbox'))
				.toHaveAttribute('aria-describedby', 'note own-caption');
		});
	});

	describe("a caption or message given its own id, by which its input is described once drawn in the browser, where Primer points at an id it doesn't draw", () => {
		it('describes a select by them, and follows them as they change', async () => {
			const { rerender } = await draw(formControls.ownIds);
			const field = page.getByRole('combobox');
			await expect.element(field).toHaveAttribute('aria-describedby', 'val cap');
			await expect.element(field).toHaveAccessibleDescription('Fine Hint');
			await rerender({ caption: { text: 'Hint', id: 'cap2' } });
			await expect.element(field).toHaveAttribute('aria-describedby', 'val cap2');
			await rerender({ caption: { text: 'Hint' } });
			await expect.element(field).toHaveAttribute('aria-describedby', 'val f-caption');
			await expect.element(page.getByText('Hint')).toHaveAttribute('id', 'f-caption');
			await rerender({ caption: undefined, validation: { text: 'Fine', variant: 'success' } });
			await expect.element(field).toHaveAttribute('aria-describedby', 'f-validationMessage');
		});

		it("describes a checkbox by its caption's own id", async () => {
			await draw({
				fc: { id: 'c', layout: 'horizontal' },
				label,
				input: checkbox,
				caption: { text: CAPTION_TEXT, id: 'mine' }
			});
			await expect.element(page.getByRole('checkbox')).toHaveAccessibleDescription(CAPTION_TEXT);
			await expect.element(page.getByRole('checkbox')).toHaveAttribute('aria-describedby', 'mine');
		});
	});

	it('warns of a Checkbox or Radio in the vertical layout, which Primer would lay out horizontally', async () => {
		for (const input of [checkbox, { type: 'radio', props: { value: 'a', name: 'n' } }] as const) {
			const warnings = await caught('warn', () => draw({ label, input }));
			expect(warnings).toEqual([
				'Warning: a checkbox or radio is laid out horizontally: pass layout="horizontal" to the parent component, <FormControl>'
			]);
		}
	});

	it("doesn't draw its input in the validation message's state, and warns, unless the input has it", async () => {
		const warnings = await caught('warn', () =>
			draw({ label, input: select, validation: { text: ERROR_TEXT, variant: 'error' } })
		);
		expect(warnings).toEqual([
			"Warning: the input isn't drawn in its validation message's state: pass the message's variant to the input component as validationStatus"
		]);
		await expect.element(page.getByRole('combobox')).toHaveAttribute('aria-invalid', 'false');
	});

	it('warns of a leading visual beside a Select in the horizontal layout, as Primer does', async () => {
		const warnings = await caught('warn', () =>
			draw({ fc: { layout: 'horizontal' }, label, input: select, leadingVisual: true })
		);
		expect(warnings).toHaveLength(1);
		await expect.element(page.getByLabelText('Icon label')).toBeInTheDocument();
	});

	it("disables its input, label and caption in a disabled CheckboxGroup, as Primer's does", async () => {
		await render(InGroup, { disabled: true });
		for (const n of [1, 2, 3])
			await expect.element(page.getByTestId(`checkbox-${n}`)).toBeDisabled();
		for (const labelElement of document.querySelectorAll('[data-component="FormControl.Label"]'))
			expect(labelElement).toHaveAttribute('data-control-disabled', '');
		for (const caption of document.querySelectorAll('[data-component="FormControl.Caption"]'))
			expect(caption).toHaveAttribute('data-control-disabled', '');
	});

	it('follows its props as they change', async () => {
		const { root, rerender } = await draw({ fc: { id: 'a' }, label, input: select });
		const field = page.getByRole('combobox');
		await rerender({
			fc: { id: 'b', disabled: true, required: true },
			label,
			input: select,
			caption: { text: CAPTION_TEXT }
		});
		await expect.element(field).toHaveAttribute('id', 'b');
		await expect.element(field).toBeDisabled();
		await expect.element(field).toBeRequired();
		await expect.element(field).toHaveAttribute('aria-describedby', 'b-caption');
		await expect
			.element(page.getByText(LABEL_TEXT).element().closest('label'))
			.toHaveAttribute('for', 'b');
		await expect.element(page.getByText(CAPTION_TEXT)).toHaveAttribute('id', 'b-caption');
		// rerender keeps any prop left out, so the caption is taken away by name.
		await rerender({ fc: { id: 'b' }, label, input: select, caption: undefined });
		await expect.element(field).not.toBeDisabled();
		await expect.element(field).not.toBeRequired();
		await expect.element(field).toHaveAttribute('aria-describedby', '');
		expect(root).toHaveClass('ControlVerticalLayout');
	});

	describe('styles', () => {
		// Each part's box, in the order the layout stacks them.
		function parts(root: HTMLElement) {
			return [...root.children].map((part) => part as HTMLElement);
		}

		it('stacks its label, input, message and caption, 4px apart, at their own widths', async () => {
			const { root } = await draw({
				label,
				input: { type: 'select', props: { validationStatus: 'error' } },
				validation: { text: ERROR_TEXT, variant: 'error' },
				caption: { text: CAPTION_TEXT }
			});
			const box = getComputedStyle(root);
			expect(box.display).toBe('flex');
			expect(box.flexDirection).toBe('column');
			expect(box.alignItems).toBe(computed('align-items', 'flex-start'));
			const [labelElement, ...rest] = parts(root);
			expect(getComputedStyle(labelElement).marginTop).toBe('0px');
			for (const part of rest)
				expect(getComputedStyle(part).marginTop).toBe(token('--base-size-4', 'margin-top'));
		});

		it('sets the input against a visually hidden label, and spaces what follows', async () => {
			const { root } = await draw({
				label: { ...label, visuallyHidden: true },
				input: select,
				caption: { text: CAPTION_TEXT }
			});
			const [labelElement, input, caption] = parts(root);
			const hidden = getComputedStyle(labelElement);
			expect(hidden.position).toBe('absolute');
			expect([hidden.width, hidden.height]).toEqual(['1px', '1px']);
			expect(hidden.clipPath).toBe('inset(50%)');
			expect(getComputedStyle(input).marginTop).toBe('0px');
			expect(getComputedStyle(caption).marginTop).toBe(token('--base-size-4', 'margin-top'));
		});

		it('draws its label in the semibold body size, with the required mark 4px after it', async () => {
			const { root } = await draw({ fc: { required: true }, label, input: select });
			const labelElement = parts(root)[0];
			const text = getComputedStyle(labelElement);
			expect(text.display).toBe('block');
			expect(text.fontSize).toBe(token('--text-body-size-medium', 'font-size'));
			expect(text.fontWeight).toBe(token('--base-text-weight-semibold', 'font-weight'));
			expect(text.color).toBe(token('--fgColor-default', 'color'));
			expect(text.cursor).toBe('pointer');
			const required = getComputedStyle(labelElement.firstElementChild!);
			expect(required.display).toBe('flex');
			expect(required.columnGap).toBe(token('--base-size-4', 'column-gap'));
		});

		it('draws its caption small and muted, and its label and caption greyed when disabled', async () => {
			const enabled = await draw({ label, input: select, caption: { text: CAPTION_TEXT } });
			const caption = getComputedStyle(parts(enabled.root)[2]);
			expect(caption.display).toBe('block');
			expect(caption.fontSize).toBe(token('--text-body-size-small', 'font-size'));
			expect(caption.color).toBe(token('--fgColor-muted', 'color'));
			await enabled.unmount();

			const disabled = await draw({
				fc: { disabled: true },
				label,
				input: select,
				caption: { text: CAPTION_TEXT }
			});
			const [labelElement, , captionElement] = parts(disabled.root);
			const grey = token('--control-fgColor-disabled', 'color');
			expect(getComputedStyle(labelElement).color).toBe(grey);
			expect(getComputedStyle(labelElement).cursor).toBe('not-allowed');
			expect(getComputedStyle(captionElement).color).toBe(grey);
		});

		it('lays a checkbox beside its label and caption, in the normal weight, set in from the box', async () => {
			const { root } = await draw({
				fc: { layout: 'horizontal' },
				label,
				input: checkbox,
				caption: { text: CAPTION_TEXT }
			});
			const box = getComputedStyle(root);
			expect(box.display).toBe('flex');
			expect(box.flexDirection).toBe('row');
			expect(box.alignItems).toBe('normal');
			const [inputs, labels] = parts(root);
			const input = getComputedStyle(inputs.firstElementChild!);
			expect([input.marginLeft, input.marginRight]).toEqual(['0px', '0px']);
			for (const part of labels.children)
				expect(getComputedStyle(part).paddingLeft).toBe(
					token('--stack-gap-condensed', 'padding-left')
				);
			expect(getComputedStyle(labels.firstElementChild!).fontWeight).toBe(
				token('--base-text-weight-normal', 'font-weight')
			);
		});

		it('centres a checkbox with a leading visual, which is muted, 8px in, and grows beside a caption', async () => {
			const plain = await draw({
				fc: { layout: 'horizontal' },
				label,
				input: checkbox,
				leadingVisual: true
			});
			expect(getComputedStyle(plain.root).alignItems).toBe('center');
			const wrapper = parts(plain.root)[1];
			const outer = getComputedStyle(wrapper);
			expect(outer.marginLeft).toBe(token('--base-size-8', 'margin-left'));
			expect(outer.color).toBe(token('--fgColor-muted', 'color'));
			const visual = wrapper.firstElementChild as HTMLElement;
			const inner = getComputedStyle(visual);
			expect(inner.display).toBe('flex');
			expect(inner.minWidth).toBe(token('--text-body-size-large', 'min-width'));
			expect(getComputedStyle(visual.firstElementChild!).minWidth).toBe('16px');
			await plain.unmount();

			const captioned = await draw({
				fc: { layout: 'horizontal', disabled: true },
				label,
				input: checkbox,
				leadingVisual: true,
				caption: { text: CAPTION_TEXT }
			});
			const captionedWrapper = parts(captioned.root)[1];
			const captionedVisual = captionedWrapper.firstElementChild as HTMLElement;
			expect(getComputedStyle(captionedWrapper).color).toBe(
				token('--control-fgColor-disabled', 'color')
			);
			expect(getComputedStyle(captionedVisual).minWidth).toBe(token('--base-size-24', 'min-width'));
			expect(getComputedStyle(captionedVisual.firstElementChild!).minWidth).toBe('24px');
		});
	});
});
