import { render } from 'svelte/server';
import { afterEach, describe, expect, it } from 'vitest';
import { served } from '../../testing/NavListMarkup.js';
import { withoutComments } from '../../testing/RadioGroupMarkup.js';
import { where } from '../../testing/where.svelte.js';
import NavListCase from './NavListCase.test.svelte';
import NavListSite from './NavListSite.test.svelte';

afterEach(() => {
	where.path = '/';
});

describe('NavList on the server', () => {
	it('is drawn', async () => {
		const { body } = render(NavListCase, { props: served });
		await expect(body).toMatchFileSnapshot('../../testing/NavList.server.txt');
	});

	it.each([
		['/', { Foods: false, Drinks: false, Setup: false }],
		['/foods', { Foods: true, Drinks: false, Setup: false }],
		['/tea', { Foods: true, Drinks: true, Setup: false }],
		['/site', { Foods: false, Drinks: false, Setup: true }]
	])('has the sections open that the current item is in: %s', (path, sections) => {
		where.path = path;
		const { body } = render(NavListSite);
		const drawn = [
			...withoutComments(body).matchAll(
				/<button[^>]* aria-expanded="(\w+)".*?ItemLabel[^>]*>\s*(\w+)/gs
			)
		].map(([, isOpen, name]) => [name, isOpen === 'true']);
		expect(Object.fromEntries(drawn)).toEqual(sections);
		expect(body.match(/data-active="true"/g)).toHaveLength(1);
	});

	it('has a section closed that the app closes, and marks it as active', () => {
		where.path = '/foods';
		const { body } = render(NavListSite, { props: { open: false } });
		expect(body).not.toContain('aria-expanded="true"');
		expect(body).toMatch(/<li[^>]* data-active="true"[^>]* data-has-subitem="true"/);
	});
});
