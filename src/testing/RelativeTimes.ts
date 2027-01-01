// What is drawn on a server and hydrated in a browser: an hour and a half after the first.
import type { RelativeTimeProps } from '../lib/RelativeTime/types.js';

export const servedAt = Date.parse('2026-11-03T16:34:00Z');

export const times: RelativeTimeProps[] = [
	{ datetime: '2026-11-03T15:04:00Z', lang: 'en-US', timeZone: 'America/Los_Angeles' },
	{ date: new Date('2026-11-03T15:04:00Z'), lang: 'de', timeZone: 'Europe/Berlin', noTitle: true },
	{ datetime: '2024-03-07T00:30:00Z', lang: 'en-US', timeZone: 'America/Los_Angeles' },
	{ datetime: '2024-03-07T00:30:00Z', class: 'own', title: 'In March' },
	{ datetime: '2026-11-03T15:04:00Z', format: 'duration', lang: 'en', timeZone: 'UTC' },
	{ datetime: 'some day' },
	{}
];
