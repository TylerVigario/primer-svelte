import { render } from 'svelte/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { servedAt, times } from '../../testing/RelativeTimes.js';
import RelativeTime from './RelativeTime.svelte';
import RelativeTimeServed from './RelativeTimeServed.test.svelte';
import type { RelativeTimeProps } from './types.js';

describe('RelativeTime on the server', () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date'], now: servedAt });
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it('sends the words, or what it is given in their place', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { body } = render(RelativeTimeServed, { props: { times } });
		await expect(body).toMatchFileSnapshot('../../testing/RelativeTime.server.txt');
		expect(warn.mock.calls).toEqual([['Warning:', 'RelativeTime: "some day" isn\'t a date.']]);
	});

	it('speaks English and tells the time in UTC when told neither', () => {
		const { body } = render(RelativeTime, { props: { datetime: '2024-03-07T00:30:00Z' } });
		expect(body).toContain('title="Mar 7, 2024, 12:30 AM UTC"');
		expect(body).toContain('on Mar 7, 2024');
	});

	it('asks for English, whatever the language of the server is', () => {
		const formatter = vi.spyOn(Intl, 'DateTimeFormat');
		const relative = vi.spyOn(Intl, 'RelativeTimeFormat');
		const draw = (props: RelativeTimeProps) => render(RelativeTime, { props }).body;
		expect(draw({ datetime: '2024-03-07T00:30:00Z', hour: '2-digit' })).toContain('12 AM');
		expect(draw({ date: new Date(servedAt - 90_000), formatStyle: 'short' })).toContain(
			'1 min. ago'
		);
		const asked = [...formatter.mock.calls, ...relative.mock.calls].map(([lang]) => lang);
		expect(asked.length).toBeGreaterThan(1);
		expect(asked.filter((lang) => !String(lang).startsWith('en'))).toEqual([]);
	});

	it('has the hours it is given', () => {
		const { body } = render(RelativeTime, {
			props: { datetime: '2024-03-07T15:30:00Z', hourCycle: 'h23' }
		});
		expect(body).toContain('title="Mar 7, 2024, 15:30 UTC"');
	});

	it('makes each formatter once, and keeps no more than a hundred', () => {
		const formatter = vi.spyOn(Intl, 'DateTimeFormat');
		const draw = (timeZone: string) =>
			render(RelativeTime, { props: { datetime: '2024-03-07T15:30:00Z', timeZone } }).body;
		draw('Europe/Oslo');
		const made = formatter.mock.calls.length;
		expect(made).toBeGreaterThan(0);
		draw('Europe/Oslo');
		expect(formatter).toHaveBeenCalledTimes(made);
		for (const timeZone of Intl.supportedValuesOf('timeZone').slice(0, 60)) draw(timeZone);
		formatter.mockClear();
		draw('Europe/Oslo');
		expect(formatter.mock.calls.length).toBeGreaterThan(0);
	});
});
