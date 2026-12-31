import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { served } from '../../testing/SegmentedControlMarkup.js';
import SegmentedControlServed from './SegmentedControlServed.test.svelte';

describe('SegmentedControl on the server', () => {
	it('is drawn, with the segment that is selected and with that in its menu button', async () => {
		const { body } = render(SegmentedControlServed, { props: { controls: Object.values(served) } });
		await expect(body).toMatchFileSnapshot('../../testing/SegmentedControl.server.txt');
	});
});
