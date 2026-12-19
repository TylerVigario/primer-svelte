import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import Radio from './Radio.svelte';
import Radios from './Radios.test.svelte';

describe('Radio, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Radio).toBe(Radio);
	});

	it('draws a radio input with its value, name, state and the class it is given', () => {
		const { body } = render(Radio, {
			props: { name: 'pick', value: 'one', checked: true, class: 'mine' }
		});
		expect(body).toMatch(
			/<input type="radio" value="one" name="pick" checked="" aria-checked="true" class="mine Input Radio svelte-[a-z0-9]+" data-component="Radio"\/>/
		);
	});

	it("takes its group's name", () => {
		const { body } = render(Radios, {
			props: { group: { name: 'fruit' }, radios: [{ value: 'apple' }] }
		});
		expect(body).toMatch(/<input type="radio" value="apple" name="fruit" /);
	});
});
