// The types of RelativeTime's props, as calls that svelte-check checks the way it checks one drawn in
// markup.
import type { ComponentInternals } from 'svelte';
import { expectTypeOf } from 'vitest';
import RelativeTime from './RelativeTime.svelte';
import type { RelativeTimeUpdatedEvent } from './RelativeTimeUpdatedEvent.js';
import type { RelativeTimeProps } from './types.js';

declare const internal: ComponentInternals;

export function shouldTypeItsRef() {
	expectTypeOf<RelativeTimeProps['ref']>().toEqualTypeOf<HTMLTimeElement | null | undefined>();
}

export function shouldAcceptCallWithNoProps() {
	return RelativeTime(internal, {});
}

export function shouldAcceptItsPropsAndThoseOfATime() {
	return RelativeTime(internal, {
		date: new Date(),
		datetime: '2026-03-07T12:22:00Z',
		format: 'datetime',
		absoluteFormat: 'compact',
		weekday: '',
		hour: 'numeric',
		hourCycle: 'h23',
		timeZoneName: 'shortOffset',
		onRelativeTimeUpdated: (event: RelativeTimeUpdatedEvent) => void event.newText.length,
		'aria-hidden': true,
		onclick: (event: MouseEvent & { currentTarget: HTMLTimeElement }) =>
			void event.currentTarget.dateTime
	});
}

export function shouldNotAcceptWhatItDoesNotKnow() {
	return [
		// @ts-expect-error a number is not a date
		RelativeTime(internal, { date: 1 }),
		// @ts-expect-error there is no such format
		RelativeTime(internal, { format: 'short' }),
		// @ts-expect-error a part of a date is not a number
		RelativeTime(internal, { day: 2 }),
		// @ts-expect-error there is no such tense
		RelativeTime(internal, { tense: 'present' })
	];
}
