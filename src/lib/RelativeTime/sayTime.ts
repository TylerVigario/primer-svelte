// Ported from @github/relative-time-element 5.5.0 (MIT, see LICENSE-RELATIVE-TIME):
// src/relative-time-element.ts, in github.com/github/relative-time-element. Which unit a time is said
// in comes from that package itself.
//
// It departs from it only in that:
// - how long the words last is told to the second, minute or day they change at, where the package
//   looks again only once an hour after the first, and says "in 1 hour" when six minutes are left.
// - "on" comes before English dates alone, where the package puts it before those of any language.
// - a time zone that isn't known is passed over, where the package throws.
// - a time nearer than the precision is "now", as on the package's main branch, and not "this hour",
//   and for micro "1m", and not "0d 1m".
import {
	applyDuration,
	Duration,
	elapsedTime,
	getSingleUnit,
	isDuration,
	msUntilNextDay,
	roundToSingleUnit
} from '@github/relative-time-element/duration';
import { warning } from '../internal/utils/warning.js';
import type { RelativeTimeOptions } from './types.js';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const oneMinute = new Duration(0, 0, 0, 0, 0, 1);

/** What to say of a time, and for how many milliseconds that holds. */
export interface Said {
	text: string;
	title: string;
	lasts: number;
}

type Options = Omit<RelativeTimeOptions, 'lang'> & {
	lang?: string;
	/** Whether the page asks for dates in place of relative times. */
	prefersAbsolute?: boolean;
};

// The browser's formatters are slow to make, in Safari most of all.
const formatters = new Map<string, unknown>();

function kept<Formatter>(
	Kind: new (lang: string | undefined, options: object) => Formatter,
	lang: string | undefined,
	options: object
): Formatter {
	const key = JSON.stringify([Kind.name, lang, options]);
	let formatter = formatters.get(key) as Formatter | undefined;
	if (!formatter) {
		if (formatters.size >= 100) formatters.clear();
		formatter = new Kind(lang, options);
		formatters.set(key, formatter);
	}
	return formatter;
}

const dates = (lang: string | undefined, options: Intl.DateTimeFormatOptions) =>
	kept(Intl.DateTimeFormat, lang, options);

const relative = (lang: string | undefined, options: Intl.RelativeTimeFormatOptions) =>
	kept(Intl.RelativeTimeFormat, lang, options);

/** The language when it is one, and nothing, which is the browser's own, when it isn't. */
export function knownLanguage(lang: string | null | undefined) {
	try {
		return lang ? Intl.getCanonicalLocales(lang)[0] : undefined;
	} catch {
		return undefined;
	}
}

const unknownTimeZones = new Set<string>();

/** The time zone when it is known here, and nothing, which is the browser's own, when it isn't. */
export function knownTimeZone(timeZone: string | null | undefined) {
	if (!timeZone || unknownTimeZones.has(timeZone)) return undefined;
	try {
		dates('en', { timeZone });
		return timeZone;
	} catch {
		// Once for each, as this is asked each time the words are said.
		unknownTimeZones.add(timeZone);
		warning(true, `RelativeTime: there is no time zone "${timeZone}" here.`);
		return undefined;
	}
}

const hourCycles = ['h11', 'h12', 'h23', 'h24'] as const;

/** The hour cycle when it is one, and the 12 or 24 hours of the browser's own language when it isn't. */
export const knownHourCycle = (hourCycle: string | null | undefined) =>
	hourCycles.find((known) => known === hourCycle) ??
	(dates(undefined, { hour: 'numeric' }).resolvedOptions().hour12 ? 'h12' : 'h23');

const isSame = (
	unit: 'day' | 'year',
	date: Date,
	now: number,
	{ timeZone }: Pick<Options, 'timeZone'>
) => {
	const formatter = dates('en', {
		timeZone,
		year: 'numeric',
		...(unit === 'day' && { month: 'numeric', day: 'numeric' })
	});
	return formatter.format(now) === formatter.format(date);
};

function sayRelative(duration: Duration, options: Options, now: number, date: Date) {
	const { formatStyle = 'long', lang, tense, timeZone } = options;
	const isOtherTense =
		(tense === 'future' && duration.sign !== 1) || (tense === 'past' && duration.sign !== -1);
	const [count, unit] = getSingleUnit(
		roundToSingleUnit(isOtherTense ? new Duration() : duration, { relativeTo: now, date, timeZone })
	);
	return relative(lang, { numeric: 'auto', style: formatStyle }).format(
		unit === 'second' && Math.abs(count) < 10 ? 0 : count,
		unit
	);
}

function sayMicro(duration: Duration, options: Options, now: number, date: Date) {
	const { formatStyle = 'narrow', lang, tense = 'auto', timeZone } = options;
	let rounded = roundToSingleUnit(duration, { relativeTo: now, date, timeZone });
	const isOtherTense =
		(tense === 'past' && rounded.sign !== -1) || (tense === 'future' && rounded.sign !== 1);
	if (rounded.blank || (isOtherTense && rounded.months === 0)) rounded = oneMinute;
	if (tense === 'auto')
		return rounded.abs().toLocaleString(lang ?? browserLanguage(), { style: formatStyle });
	const [count, unit] = getSingleUnit(rounded);
	return relative(lang, { numeric: 'always', style: 'narrow' }).format(
		Math.abs(count) * (tense === 'past' ? -1 : 1),
		unit
	);
}

function sayDuration(duration: Duration, options: Options) {
	const {
		format,
		formatStyle = format === 'elapsed' ? 'narrow' : 'long',
		lang = browserLanguage(),
		precision = 'second',
		tense
	} = options;
	const isOtherTense =
		(tense === 'past' && duration.sign !== -1) || (tense === 'future' && duration.sign !== 1);
	if (duration.blank || isOtherTense) {
		return new Duration().toLocaleString(lang, {
			style: formatStyle,
			[`${precision}sDisplay`]: 'always'
		});
	}
	return duration.abs().toLocaleString(lang, { style: formatStyle });
}

const browserLanguage = () => dates(undefined, {}).resolvedOptions().locale;

function sayDate(date: Date, options: Options, now: number) {
	const { format, formatStyle = 'short', hourCycle, lang, timeZone } = options;
	const isDatetime = format === 'datetime';
	const formatter = dates(lang, {
		second: options.second || undefined,
		minute: options.minute || undefined,
		hour: options.hour || undefined,
		weekday: (options.weekday ?? (isDatetime ? formatStyle : undefined)) || undefined,
		day: (options.day ?? 'numeric') || undefined,
		month: (options.month ?? (isDatetime ? formatStyle : 'short')) || undefined,
		year:
			(options.year ?? (isSame('year', date, now, options) ? undefined : 'numeric')) || undefined,
		timeZoneName: options.timeZoneName || undefined,
		timeZone,
		hourCycle
	});
	const isEnglish = /^en\b/.test(formatter.resolvedOptions().locale);
	const prefix = options.prefix ?? (isDatetime || !isEnglish ? '' : 'on');
	return `${prefix} ${formatter.format(date)}`.trim();
}

/** What comes before the first field of a date, and after its last. */
function affixes(formatter: Intl.DateTimeFormat, date: Date) {
	const parts = formatter.formatToParts(date);
	const literal = (part: Intl.DateTimeFormatPart | undefined) =>
		part?.type === 'literal' ? part.value : '';
	return [literal(parts[0]), literal(parts.at(-1))] as const;
}

function withoutAffixes(text: string, start: string, end: string) {
	if (text.startsWith(start) && text.endsWith(end) && start.length + end.length <= text.length) {
		return text.slice(start.length, text.length - end.length);
	}
}

/** "today at 3:04 PM": the word for today in the place of the date, in the language's own order. */
function sayTodayCompactly(date: Date, { lang, timeZone }: Options) {
	const options = { timeZone, hourCycle: 'h12' } as const;
	const today = relative(lang, { numeric: 'auto' }).format(0, 'day');
	const time = dates(lang, { ...options, hour: 'numeric', minute: '2-digit' }).format(date);
	const sideBySide = `${today} ${time}`;

	const both = dates(lang, { ...options, dateStyle: 'long', timeStyle: 'short' });
	// These have no word between a date and its time.
	if (/^(ja|zh|yue)(-|$)/.test(both.resolvedOptions().locale)) return sideBySide;

	const parts = both.formatToParts(date);
	const fields = parts.flatMap(({ type }, index) =>
		type === 'literal'
			? []
			: [{ index, isTime: type === 'hour' || type === 'minute' || type === 'dayPeriod' }]
	);
	const [first] = fields;
	const last = fields.at(-1);
	if (!first || !last) return sideBySide;
	const timeFirst = first.isTime;
	const turn = fields.findIndex(({ isTime }) => isTime !== timeFirst);
	const before = fields[turn - 1];
	const after = fields[turn];
	if (!before || !after || fields.slice(turn).some(({ isTime }) => isTime === timeFirst)) {
		return sideBySide;
	}

	const ofDate = affixes(dates(lang, { ...options, dateStyle: 'long' }), date);
	const ofTime = affixes(dates(lang, { ...options, timeStyle: 'short' }), date);
	const [start, end] = timeFirst ? [ofTime, ofDate] : [ofDate, ofTime];
	const text = (from: number, to?: number) =>
		parts
			.slice(from, to)
			.map(({ value }) => value)
			.join('');
	const prefix = withoutAffixes(text(0, first.index), '', start[0]);
	const between = withoutAffixes(text(before.index + 1, after.index), start[1], end[0]);
	const suffix = withoutAffixes(text(last.index + 1), end[1], '');
	if (
		prefix === undefined ||
		!between ||
		suffix === undefined ||
		/^[\p{L}\p{M}\p{N}]|[\p{L}\p{M}\p{N}]$/u.test(between)
	) {
		return sideBySide;
	}
	const [one, other] = timeFirst ? [time, today] : [today, time];
	return `${prefix}${one}${between}${other}${suffix}`;
}

function sayDateCompactly(date: Date, options: Options, now: number) {
	if (isSame('day', date, now, options)) return sayTodayCompactly(date, options);
	const { lang, timeZone } = options;
	return dates(lang, { timeZone, month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

/** The date a page that asks for dates gets in place of "3 hours ago". */
function sayPreferredDate(date: Date, options: Options, now: number) {
	const { hourCycle, lang, timeZone } = options;
	const time = {
		hour: 'numeric',
		minute: '2-digit',
		timeZoneName: 'short',
		timeZone,
		hourCycle
	} as const;
	if (isSame('day', date, now, options)) {
		const today = relative(lang, { numeric: 'auto' }).format(0, 'day');
		return `${today.charAt(0).toLocaleUpperCase(lang)}${today.slice(1)} ${dates(lang, time).format(date)}`;
	}
	return dates(lang, {
		...time,
		day: 'numeric',
		month: 'short',
		year: isSame('year', date, now, options) ? undefined : 'numeric'
	}).format(date);
}

const sayTitle = (date: Date, { hourCycle, lang, timeZone }: Options) =>
	dates(lang, {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
		timeZoneName: 'short',
		timeZone,
		hourCycle
	}).format(date);

/** How long until the time is a whole number of units, and the offset, away. */
function untilNext(unit: number, distance: number, offset = 0) {
	return distance > 0 ? ((distance - offset) % unit) + 1 : unit - ((-distance - offset) % unit);
}

/** How long until what is said of a time less than a day away may be another thing. */
function untilOther(distance: number, precision: RelativeTimeOptions['precision']) {
	if (Math.abs(distance) < MINUTE) return untilNext(SECOND, distance);
	// 55 seconds are rounded up to a minute.
	return untilNext(MINUTE, distance, precision === 'second' ? 55 * SECOND : 0);
}

/** What to say of a time. */
export function sayTime(at: number, now: number, options: Options): Said {
	const { format = 'auto', precision = format === 'micro' ? 'minute' : 'second', tense } = options;
	const date = new Date(at);
	const distance = at - now;
	const isSpan = format === 'duration' || format === 'elapsed';
	const threshold =
		options.threshold && isDuration(options.threshold)
			? options.threshold
			: format === 'micro'
				? undefined
				: 'P30D';
	const duration = elapsedTime(date, precision, now);

	let isDate = format === 'datetime';
	if (format === 'micro') {
		const exact = elapsedTime(date, 'millisecond', now);
		isDate = threshold !== undefined && Duration.compare(exact, threshold) === -1;
	} else if (!isDate && !isSpan && tense !== 'past' && tense !== 'future') {
		isDate = threshold !== undefined && Duration.compare(duration, threshold) !== 1;
	}

	const isPreferredDate = Boolean(options.prefersAbsolute) && !isSpan;
	let text;
	if (options.absoluteFormat === 'compact' && (isPreferredDate || isDate)) {
		text = sayDateCompactly(date, options, now);
	} else if (isPreferredDate) {
		text = sayPreferredDate(date, options, now);
	} else if (isDate) {
		text = sayDate(date, options, now);
	} else if (isSpan) {
		text = sayDuration(duration, options);
	} else {
		text = (format === 'micro' ? sayMicro : sayRelative)(duration, options, now, date);
	}

	// At least once an hour, as a timer can stand still while the computer sleeps.
	const changes = [HOUR, msUntilNextDay(now, options.timeZone)];
	if (isSpan) {
		changes.push(untilNext(precision === 'second' ? SECOND : MINUTE, distance));
	} else if (!isPreferredDate && !isDate && Math.abs(distance) < DAY) {
		// Past a day, they change at midnight.
		changes.push(untilOther(distance, precision));
	}
	if (threshold) {
		const reach = Math.abs(applyDuration(now, Duration.from(threshold)).getTime() - now);
		// Its months are as long as those to come, so a time may also pass it on a whole day.
		changes.push(
			...[distance - reach + 1, distance + reach, untilNext(DAY, distance)].filter(
				(change) => change > 0
			)
		);
	}

	return { text, title: sayTitle(date, options), lasts: Math.min(...changes) };
}
