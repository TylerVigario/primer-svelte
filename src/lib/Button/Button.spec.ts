import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { asDrawn, asPorted, buttons, primerMarkup } from '../../testing/ButtonMarkup.js';
import * as entry from '../index.js';
import Button from './Button.svelte';
import ButtonCases from './ButtonCases.test.svelte';
import ButtonPage from './ButtonPage.test.svelte';
import LinkButton from './LinkButton.svelte';

describe('Button, drawn on the server', () => {
	it("is exported from the package's main entry, as LinkButton is, and ButtonBase isn't", () => {
		expect(entry.Button).toBe(Button);
		expect(entry.LinkButton).toBe(LinkButton);
		expect(entry).not.toHaveProperty('ButtonBase');
	});

	it('has a case for each of the shapes Primer drew', () => {
		expect(Object.keys(buttons)).toEqual(Object.keys(primerMarkup));
	});

	it.each(Object.entries(buttons))("draws Primer's markup: %s", (shape, drawn) => {
		const { body } = render(ButtonCases, { props: drawn });
		expect(asDrawn(body)).toBe(asPorted(primerMarkup[shape]));
	});

	// The browser's tests hydrate these.
	it('draws a button that loads', async () => {
		const { body } = render(ButtonCases, { props: buttons['loading all'] });
		await expect(body).toMatchFileSnapshot('../../testing/Button.server.txt');
	});

	it('draws a button that loads in a paragraph, which can hold all of it', async () => {
		const props = { shown: 'paragraph', given: { loading: true } } as const;
		const { body } = render(ButtonPage, { props });
		expect(body).not.toMatch(/<(?!\/?(?:p|button|span|svg|circle|path)\b)[a-z]/);
		await expect(body).toMatchFileSnapshot('../../testing/ButtonParagraph.server.txt');
	});
});
