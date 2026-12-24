import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import CheckboxOrRadioGroupCaption from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupCaption.svelte';
import CheckboxOrRadioGroupLabel from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupLabel.svelte';
import CheckboxOrRadioGroupValidation from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupValidation.svelte';
import * as entry from '../index.js';
import { asDrawn, asPorted, primerMarkup } from '../../testing/CheckboxGroupMarkup.js';
import CheckboxGroupImpl from './CheckboxGroup.svelte';
import CheckboxGroupBound from './CheckboxGroupBound.test.svelte';
import Grouped from './Grouped.test.svelte';
import { CheckboxGroup } from './index.js';

type GroupedProps = Parameters<typeof Grouped>[1];

// Each group as Primer's markup was drawn, given as the test fixture takes it.
const groups: Record<keyof typeof primerMarkup, GroupedProps> = {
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

describe('CheckboxGroup, drawn on the server', () => {
	it('is exported from the package entry, with its parts as Primer names them', () => {
		expect(entry.CheckboxGroup).toBe(CheckboxGroupImpl);
		expect(entry.CheckboxGroup).toBe(CheckboxGroup);
		expect(entry.CheckboxGroup.Caption).toBe(CheckboxOrRadioGroupCaption);
		expect(entry.CheckboxGroup.Label).toBe(CheckboxOrRadioGroupLabel);
		expect(entry.CheckboxGroup.Validation).toBe(CheckboxOrRadioGroupValidation);
	});

	for (const [shape, props] of Object.entries(groups)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(Grouped, { props });
			expect(asDrawn(body)).toBe(asPorted(primerMarkup[shape as keyof typeof primerMarkup]));
		});
	}

	it('draws checkboxes that start checked, which give it their values as it is drawn', () => {
		const { body } = render(Grouped, {
			props: {
				label: { text: 'Choices' },
				checkboxes: [
					{ value: 'one', labelText: 'One' },
					{ value: 'two', labelText: 'Two', checked: true }
				]
			}
		});
		const inputs = body.match(/<input[^>]*>/g)!;
		expect(inputs).toHaveLength(2);
		expect(inputs[0]).not.toMatch(/ checked/);
		expect(inputs[1]).toMatch(/ checked/);
	});
});

describe('CheckboxGroup, bound with bind:value, drawn on the server', () => {
	const checked = (body: string) =>
		[...body.matchAll(/<input [^>]*>/g)].map(([tag]) => / checked=""/.test(tag));

	it('draws the checkboxes of its value checked, and the rest unchecked', () => {
		const { body } = render(CheckboxGroupBound, {
			props: { start: ['two', 'three'], checkboxes: { one: { checked: true } } }
		});
		expect(checked(body)).toEqual([false, true, true]);
	});

	it('draws its checkboxes by their own checked while it has no value', () => {
		const { body } = render(CheckboxGroupBound, {
			props: { checkboxes: { one: { checked: true } } }
		});
		expect(checked(body)).toEqual([true, false, false]);
	});
});
