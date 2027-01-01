import type { Snippet } from 'svelte';
import type { HTMLTimeAttributes } from 'svelte/elements';
import type { RelativeTimeUpdatedEvent } from './RelativeTimeUpdatedEvent.js';

/** How a time is said: a part of it, or, with `''`, not at all. */
type Part<Name extends keyof Intl.DateTimeFormatOptions> = Intl.DateTimeFormatOptions[Name] | '';

/** What the words of a RelativeTime are made by, apart from its date. */
export type RelativeTimeOptions = {
	/**
	 * The format with which to display the time: `relative`, which `auto` is another name for, says how
	 * long ago or how long until, `duration` says each unit of it, `datetime` says the date, and `micro`
	 * and `elapsed` are shorter kinds of `relative` and `duration`.
	 *
	 * @default 'auto'
	 */
	format?: 'auto' | 'datetime' | 'duration' | 'elapsed' | 'micro' | 'relative';
	/**
	 * Where a date is said, `compact` says today's with its time, as "today at 3:04 PM", and any other
	 * with its year and no time, whatever the parts asked for.
	 */
	absoluteFormat?: 'compact';
	/**
	 * The width of the units: `narrow` by default for `elapsed` and `micro`, `short` for `datetime`, and
	 * `long` otherwise.
	 */
	formatStyle?: 'long' | 'short' | 'narrow';
	/**
	 * The tense to keep to. With `past`, a time to come is "now", and with `future` one gone by is.
	 *
	 * @default 'auto'
	 */
	tense?: 'auto' | 'past' | 'future';
	/** The smallest unit said: `second` by default, and `minute` for `micro`. */
	precision?: 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second';
	/**
	 * How far away a time is still said relative to now, as an ISO 8601 duration. Past it, the date is
	 * said. `micro` has none unless it is given one.
	 *
	 * @default 'P30D'
	 */
	threshold?: string;
	/** What comes before a date: `on` by default in English, and nothing in other languages and for `datetime`. */
	prefix?: string;
	/** How seconds are said, where a date is. */
	second?: Part<'second'>;
	/** How minutes are said, where a date is. */
	minute?: Part<'minute'>;
	/** How hours are said, where a date is. */
	hour?: Part<'hour'>;
	/** The hours of a day, by default those of the closest `hour-cycle` attribute, or of the browser. */
	hourCycle?: Intl.DateTimeFormatOptions['hourCycle'];
	/** How the day of the week is said, where a date is: as `formatStyle` by default for `datetime`. */
	weekday?: Part<'weekday'>;
	/**
	 * How the day is said, where a date is.
	 *
	 * @default 'numeric'
	 */
	day?: Part<'day'>;
	/** How the month is said, where a date is: as `formatStyle` by default for `datetime`, and `short` otherwise. */
	month?: Part<'month'>;
	/** How the year is said, where a date is: `numeric` by default, in another year than this one. */
	year?: Part<'year'>;
	/** How the time zone is said, where a date is. */
	timeZoneName?: Part<'timeZoneName'>;
	/**
	 * The time zone, by its IANA name: by default that of the closest `time-zone` attribute, or the
	 * browser's. A server, which knows neither, takes UTC.
	 */
	timeZone?: string;
	/**
	 * The language: by default that of the closest `lang` attribute, or the browser's. A server, which
	 * knows neither, takes English.
	 */
	lang?: string | null;
};

type RelativeTimeOwnProps = RelativeTimeOptions & {
	/** The time, as an ISO 8601 string. It comes before `date`. */
	datetime?: string | null;
	/** The time, as a `Date`. */
	date?: Date | null;
	/** Takes away the `title` with the whole date and time that it has by default. */
	noTitle?: boolean;
	/** Called when the words or the title change. */
	onRelativeTimeUpdated?: (event: RelativeTimeUpdatedEvent) => void;
	/** What is shown where there is no time to say, and what a server sends in place of the words. */
	children?: Snippet;
	/** The `<time>` element, bound with `bind:ref`. */
	ref?: HTMLTimeElement | null;
};

export type RelativeTimeProps = RelativeTimeOwnProps &
	Omit<HTMLTimeAttributes, keyof RelativeTimeOwnProps>;
