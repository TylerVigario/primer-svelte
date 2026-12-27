import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as experimental from '../experimental/index.js';
import * as entry from '../index.js';
import { withoutComments } from '../../testing/RadioGroupMarkup.js';
import Announce from './Announce.svelte';
import Announcements from './Announcements.test.svelte';
import AriaAlert from './AriaAlert.svelte';
import AriaStatus from './AriaStatus.svelte';

describe('Announce, AriaStatus and AriaAlert, drawn on the server', () => {
	it('are exported from the entries Primer has them in', () => {
		expect(entry.AriaAlert).toBe(AriaAlert);
		expect(entry.AriaStatus).toBe(AriaStatus);
		expect(entry).not.toHaveProperty('Announce');
		expect(experimental.Announce).toBe(Announce);
	});

	it('draw what they hold', async () => {
		const { body } = render(Announcements, { props: { words: 'Saved' } });
		await expect(body).toMatchFileSnapshot('../../testing/Announcements.server.txt');
	});

	it.each(['Announce', 'AriaAlert', 'AriaStatus'] as const)(
		'draw the element named, with its attributes (%s)',
		(kind) => {
			const { body } = render(Announcements, {
				props: { kind, words: 'Saved', given: { as: 'span', class: 'mine', hidden: true } }
			});
			expect(withoutComments(body)).toBe('<span data-testid="container" class="mine">Saved</span>');
		}
	);
});
