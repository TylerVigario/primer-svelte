import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as entry from '../index.js';
import Spinner from './Spinner.svelte';

describe('Spinner, drawn on the server', () => {
	it('is exported from the package entry', () => {
		expect(entry.Spinner).toBe(Spinner);
	});

	it('draws a labelled spinner with no style attribute, which a Content Security Policy may refuse', () => {
		const { body } = render(Spinner);
		expect(body).toMatch(/<span [^>]*data-component="Spinner"/);
		const id = /aria-labelledby="([^"]+)"/.exec(body)?.[1];
		expect(id).toBeTruthy();
		expect(body).toMatch(new RegExp(`<span [^>]*id="${id}"[^>]*>(<!---->)?Loading`));
		expect(body).not.toMatch(/ style=/);
	});

	it('draws nothing while it waits', () => {
		expect(render(Spinner, { props: { delay: true } }).body).not.toMatch(/<svg/);
	});
});
