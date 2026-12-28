import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { numbered } from '../../testing/LabelGroupMarkup.js';
import LabelGroupCase from './LabelGroupCase.test.svelte';

const labels = numbered(5);

it('hides the labels after a number of them on the server', async () => {
	const { body } = render(LabelGroupCase, { props: { labels, own: { visibleChildCount: 3 } } });
	await expect(body).toMatchFileSnapshot('../../testing/LabelGroup.server.txt');
	expect(body.match(/ItemWrapper--hidden/g)?.length).toBe(2);
	expect(body).toContain('Show +2 more');
});

it('draws all labels on the server where it has to measure them', () => {
	const { body } = render(LabelGroupCase, {
		props: { labels, own: { visibleChildCount: 'auto' } }
	});
	expect(body).not.toContain('ItemWrapper--hidden');
	expect(body).not.toContain('LabelGroup.Toggle');
});
