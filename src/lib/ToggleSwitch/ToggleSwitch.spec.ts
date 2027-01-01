import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { served } from '../../testing/ToggleSwitchMarkup.js';
import ToggleSwitchServed from './ToggleSwitchServed.test.svelte';

describe('ToggleSwitch on the server', () => {
	it('is drawn on or off, without what it announces later', async () => {
		const { body } = render(ToggleSwitchServed, { props: { switches: [...served] } });
		await expect(body).toMatchFileSnapshot('../../testing/ToggleSwitch.server.txt');
	});
});
