import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { served } from '../../testing/TimelineMarkup.js';
import TimelineServed from './TimelineServed.test.svelte';

describe('Timeline on the server', () => {
	it('is drawn with its parts', async () => {
		const { body } = render(TimelineServed, { props: { names: served } });
		await expect(body).toMatchFileSnapshot('../../testing/Timeline.server.txt');
	});
});
