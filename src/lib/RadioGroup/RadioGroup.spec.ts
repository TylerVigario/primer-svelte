import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import CheckboxOrRadioGroupCaption from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupCaption.svelte';
import CheckboxOrRadioGroupLabel from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupLabel.svelte';
import CheckboxOrRadioGroupValidation from '../internal/components/CheckboxOrRadioGroup/CheckboxOrRadioGroupValidation.svelte';
import * as entry from '../index.js';
import Grouped from './Grouped.test.svelte';
import RadioGroupBound from './RadioGroupBound.test.svelte';
import { RadioGroup } from './index.js';
import { asDrawn, asPorted, primerMarkup } from '../../testing/RadioGroupMarkup.js';
import RadioGroupImpl from './RadioGroup.svelte';

type GroupedProps = Parameters<typeof Grouped>[1];

// Each group as Primer's markup was drawn, given as the test fixture takes it.
const groups: Record<keyof typeof primerMarkup, GroupedProps> = {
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

describe('RadioGroup, drawn on the server', () => {
	it('is exported from the package entry, with its parts as Primer names them', () => {
		expect(entry.RadioGroup).toBe(RadioGroupImpl);
		expect(entry.RadioGroup).toBe(RadioGroup);
		expect(entry.RadioGroup.Caption).toBe(CheckboxOrRadioGroupCaption);
		expect(entry.RadioGroup.Label).toBe(CheckboxOrRadioGroupLabel);
		expect(entry.RadioGroup.Validation).toBe(CheckboxOrRadioGroupValidation);
	});

	for (const [shape, props] of Object.entries(groups)) {
		it(`draws Primer's markup: ${shape}`, () => {
			const { body } = render(Grouped, { props });
			expect(asDrawn(body)).toBe(asPorted(primerMarkup[shape as keyof typeof primerMarkup]));
		});
	}

	it("draws Primer's validation icons, 12px and in the text's colour", () => {
		const icon = (variant: 'error' | 'success') =>
			render(Grouped, {
				props: { ...groups.labelled, validation: { text: 'Wrong', variant } }
			}).body.match(/<svg[^>]*>/)?.[0];
		expect(icon('error')).toMatch(/class="octicon octicon-alert-fill svelte-[a-z0-9]+"/);
		expect(icon('success')).toMatch(/class="octicon octicon-check-circle-fill svelte-[a-z0-9]+"/);
		for (const variant of ['error', 'success'] as const) {
			expect(icon(variant)).toMatch(/ width="12" height="12" fill="currentColor" /);
		}
	});

	it('links its parts by the id it makes when given none', () => {
		const { body } = render(Grouped, { props: { ...groups.unlabelled, id: undefined } });
		const caption = body.match(/<span [^>]*data-component="RadioGroup.Caption" id="([^"]+)"/)?.[1];
		expect(caption).toMatch(/-caption$/);
		const id = caption!.replace(/-caption$/, '');
		expect(body).toContain(
			`aria-describedby="${id}-validationMessage ${id}-caption ${id}-requiredMessage"`
		);
		expect(body).toContain(`<span id="${id}-validationMessage"`);
		expect(body).toContain(`id="${id}-requiredMessage"`);
	});

	it('draws a group with no label without a warning, which it gives in the browser', () => {
		const { body } = render(Grouped, { props: { name: 'g', child: true } });
		expect(asDrawn(body)).toMatch(/^<div><div data-component="RadioGroup"/);
	});
});

describe('RadioGroup, bound with bind:value, drawn on the server', () => {
	const inputs = (body: string) => [...body.matchAll(/<input [^>]*>/g)].map(([tag]) => tag);

	it('draws the radio of its value checked, and the rest unchecked', () => {
		const { body } = render(RadioGroupBound, {
			props: { start: 'two', radios: { one: { checked: true } } }
		});
		const [one, two, three] = inputs(body);
		expect(two).toMatch(/ checked="" /);
		expect(two).toMatch(/ aria-checked="true" /);
		for (const other of [one, three]) {
			expect(other).not.toMatch(/ checked="" /);
			expect(other).toMatch(/ aria-checked="false" /);
		}
	});

	it('draws the markup that the test in the browser hydrates', async () => {
		const { body } = render(RadioGroupBound, { props: { start: 'one' } });
		await expect(body).toMatchFileSnapshot('../../testing/RadioGroupBound.server.txt');
	});

	it('draws its radios by their own checked while it has no value', () => {
		const { body } = render(RadioGroupBound, { props: { radios: { one: { checked: true } } } });
		const [one, two, three] = inputs(body);
		expect(one).toMatch(/ checked="" /);
		for (const other of [two, three]) expect(other).not.toMatch(/ checked="" /);
	});
});
