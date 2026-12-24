import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import {
	asDrawn,
	asPorted,
	portedMarkup,
	primerMarkup,
	primerValueMarkup,
	selects,
	valueSelects
} from '../../testing/SelectMarkup.js';
import SelectImpl from './Select.svelte';
import SelectOptGroup from './SelectOptGroup.svelte';
import SelectOption from './SelectOption.svelte';
import SelectBound from './SelectBound.test.svelte';
import Selects from './Selects.test.svelte';
import { Select } from './index.js';

describe('Select, drawn on the server', () => {
	it('is exported from the package entry, with its parts as Primer names them', () => {
		expect(entry.Select).toBe(SelectImpl);
		expect(entry.Select).toBe(Select);
		expect(entry.Select.Option).toBe(SelectOption);
		expect(entry.Select.OptGroup).toBe(SelectOptGroup);
	});

	for (const [shape, props] of Object.entries(selects)) {
		it(`draws Primer's markup, but for its departure: ${shape}`, () => {
			const { body } = render(Selects, { props });
			expect(asDrawn(body)).toBe(asPorted(portedMarkup[shape as keyof typeof portedMarkup]));
		});
	}

	for (const [shape, props] of Object.entries(valueSelects)) {
		it(`draws Primer's markup for a Select given a value: ${shape}`, () => {
			const { body } = render(Selects, { props });
			expect(asDrawn(body)).toBe(
				asPorted(primerValueMarkup[shape as keyof typeof primerValueMarkup])
			);
		});
	}

	it('draws the option its binding holds selected', () => {
		const { body } = render(SelectBound, { props: { start: 'two' } });
		expect(asDrawn(body)).toContain(
			'<option value="one" data-component="Select.Option">Choice one</option><option value="two" data-component="Select.Option" selected="">Choice two</option><option value="three" data-component="Select.Option">Choice three</option>'
		);
	});

	it('draws the markup that the test in the browser hydrates', async () => {
		const props = { start: 'one', placeholder: 'Pick a choice' };
		const { body } = render(SelectBound, { props });
		await expect(body).toMatchFileSnapshot('../../testing/SelectBound.server.txt');
	});

	it("departs from Primer's markup only in drawing the placeholder selected", () => {
		for (const shape of Object.keys(primerMarkup) as (keyof typeof primerMarkup)[]) {
			expect(portedMarkup[shape] === primerMarkup[shape], shape).toBe(shape !== 'placeholder');
		}
	});
});
