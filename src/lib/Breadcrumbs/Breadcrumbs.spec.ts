import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { served } from '../../testing/BreadcrumbsMarkup.js';
import BreadcrumbsServed from './BreadcrumbsServed.test.svelte';

describe('Breadcrumbs on the server', () => {
	it('is drawn, with the crumbs in the menu that go there by their number', async () => {
		const { body } = render(BreadcrumbsServed, { props: { trails: Object.values(served) } });
		await expect(body).toMatchFileSnapshot('../../testing/Breadcrumbs.server.txt');
	});
});
