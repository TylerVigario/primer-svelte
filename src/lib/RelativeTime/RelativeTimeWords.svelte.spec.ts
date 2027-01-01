// The words against those of GitHub's own element, which Primer React 38.50.0 draws, in the same
// browser at the same moment.
import { RelativeTimeElement } from '@github/relative-time-element/relative-time';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { sayTime } from './sayTime.js';
import type { RelativeTimeOptions } from './types.js';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// A Friday afternoon on a leap year's last day of February, one of the harder ones to count from.
const now = Date.parse('2028-02-29T22:17:36.250Z');

const distances = [
	...[0, 0.4, 5, 9.9, 10, 30, 54.9, 55, 59.9].map((seconds) => seconds * SECOND),
	...[1, 1.5, 30, 54.9, 55, 59.9, 90.5].map((minutes) => minutes * MINUTE),
	...[1, 1.6, 1.95, 6, 11, 14, 20.9, 21, 22.5, 23.9].map((hours) => hours * HOUR),
	...[1, 1.4, 1.6, 2, 5, 5.9, 6, 6.6, 10, 13, 20, 26, 27, 29.9, 30, 31].map((days) => days * DAY),
	...[45, 59, 61, 100, 200, 359, 360, 365, 366, 400, 800, 3000].map((days) => days * DAY)
].flatMap((distance) => [distance, -distance]);

const attributes: Record<string, string> = {
	absoluteFormat: 'absolute-format',
	formatStyle: 'format-style',
	hourCycle: 'hour-cycle',
	lang: 'lang',
	timeZone: 'time-zone',
	timeZoneName: 'time-zone-name'
};

type Options = Omit<RelativeTimeOptions, 'lang'> & { lang: string; timeZone: string };

/** What GitHub's element says. */
function theirs(at: number, options: Options) {
	const element = new RelativeTimeElement();
	for (const [name, value] of Object.entries(options)) {
		element.setAttribute(attributes[name] ?? name, String(value));
	}
	element.setAttribute('datetime', new Date(at).toISOString());
	document.body.append(element);
	const said = { text: element.shadowRoot?.textContent, title: element.title };
	element.remove();
	return said;
}

/** What is said otherwise than GitHub's element says it, of all the distances. */
function differences(options: Options) {
	return distances.flatMap((distance) => {
		const { text, title } = sayTime(now + distance, now, { hourCycle: 'h12', ...options });
		const other = theirs(now + distance, { hourCycle: 'h12', ...options });
		return text === other.text && title === other.title
			? []
			: [{ days: distance / DAY, text, title, other }];
	});
}

const inEnglish = { lang: 'en-US', timeZone: 'UTC' };
const formats = ['auto', 'datetime', 'duration', 'elapsed', 'micro', 'relative'] as const;

beforeAll(() => {
	RelativeTimeElement.define('github-relative-time');
});

beforeEach(() => {
	vi.useFakeTimers({ toFake: ['Date'], now });
});

afterEach(() => {
	vi.useRealTimers();
});

describe("the words are those of GitHub's element", () => {
	describe.each(formats)('with the format %s', (format) => {
		it.each(['auto', 'past', 'future'] as const)('in the tense %s', (tense) => {
			expect(differences({ ...inEnglish, format, tense })).toEqual([]);
		});

		it.each(['long', 'short', 'narrow'] as const)('in the style %s', (formatStyle) => {
			expect(differences({ ...inEnglish, format, formatStyle })).toEqual([]);
			expect(differences({ ...inEnglish, format, formatStyle, tense: 'past' })).toEqual([]);
		});

		it.each(['PT90M', 'P3D', 'P1Y', 'P20Y', 'never'])('within %s', (threshold) => {
			expect(differences({ ...inEnglish, format, threshold })).toEqual([]);
		});

		// Given what comes before a date, which is "on" in every language there.
		it.each(['de', 'fr', 'ar', 'he', 'ja', 'zh-Hant', 'pt-BR', 'hi', 'en-GB'])(
			'in the language %s',
			(lang) => {
				expect(differences({ ...inEnglish, format, lang, prefix: '' })).toEqual([]);
				expect(
					differences({ ...inEnglish, format, lang, prefix: '', absoluteFormat: 'compact' })
				).toEqual([]);
			}
		);

		// Vietnamese has the time first, and the others have a letter or a full stop after the date.
		it.each(['vi', 'ko', 'bg', 'hu', 'lt', 'ru'])('of today in the language %s', (lang) => {
			const options = {
				...inEnglish,
				format,
				lang,
				prefix: '',
				absoluteFormat: 'compact'
			} as const;
			expect(differences({ ...options, threshold: 'PT0S' })).toEqual([]);
		});

		it.each(['America/Los_Angeles', 'Pacific/Kiritimati', 'Asia/Kathmandu'])(
			'in the time zone %s',
			(timeZone) => {
				expect(differences({ ...inEnglish, format, timeZone })).toEqual([]);
			}
		);

		it('where the page asks for dates', () => {
			document.body.setAttribute('data-prefers-absolute-time', 'true');
			try {
				const prefersAbsolute = true;
				for (const options of [
					{ ...inEnglish, format },
					{ ...inEnglish, format, lang: 'de', hourCycle: 'h23' as const },
					{ ...inEnglish, format, absoluteFormat: 'compact' as const }
				]) {
					const said = (distance: number) => {
						const { text } = sayTime(now + distance, now, {
							hourCycle: 'h12',
							prefersAbsolute,
							...options
						});
						return text;
					};
					expect(distances.map(said)).toEqual(
						distances.map(
							(distance) => theirs(now + distance, { hourCycle: 'h12', ...options }).text
						)
					);
				}
			} finally {
				document.body.removeAttribute('data-prefers-absolute-time');
			}
		});
	});

	it.each(['year', 'month', 'day', 'hour', 'minute', 'second'] as const)(
		'to the %s, for a span of time',
		(precision) => {
			for (const format of ['duration', 'elapsed'] as const) {
				expect(differences({ ...inEnglish, format, precision })).toEqual([]);
			}
		}
	);

	it('with each part of a date', () => {
		const parts: Omit<RelativeTimeOptions, 'lang' | 'timeZone'>[] = [
			{ weekday: '', day: '2-digit', month: '2-digit', year: '2-digit' },
			{ weekday: 'narrow', month: 'narrow', year: 'numeric' },
			{ weekday: 'long', day: '', month: 'long' },
			{ month: '', hour: 'numeric', minute: '2-digit', second: '2-digit' },
			{ hour: '2-digit', hourCycle: 'h23', timeZoneName: 'short' },
			{ hour: 'numeric', hourCycle: 'h11', timeZoneName: 'longGeneric', prefix: 'since' }
		];
		for (const part of parts) {
			for (const format of ['datetime', 'relative'] as const) {
				expect(differences({ ...inEnglish, format, ...part })).toEqual([]);
			}
		}
	});
});

describe('the words are otherwise', () => {
	it('with nothing before a date in another language than English', () => {
		const at = now - 45 * DAY;
		const say = (lang: string) => sayTime(at, now, { lang, timeZone: 'UTC' }).text;
		expect(say('en-GB')).toBe('on 15 Jan');
		expect(say('de')).toBe('15. Jan.');
		expect(theirs(at, { lang: 'de', timeZone: 'UTC' }).text).toBe('on 15. Jan.');
	});

	it('"now" for what is nearer than the precision', () => {
		const options = { ...inEnglish, precision: 'hour' } as const;
		expect(sayTime(now - 20 * MINUTE, now, options).text).toBe('now');
		expect(sayTime(now - 2 * HOUR, now, options).text).toBe('2 hours ago');
	});

	it('a minute at the least for micro, without the nothing before it', () => {
		const options = { ...inEnglish, format: 'micro', precision: 'day' } as const;
		expect(sayTime(now - 20 * MINUTE, now, options).text).toBe('1m');
		expect(theirs(now - 20 * MINUTE, options).text).toBe('0d 1m');
	});
});

describe('the words last until they change', () => {
	// The package counts months in the browser's own time zone, whichever it is told.
	const { timeZone } = new Intl.DateTimeFormat().resolvedOptions();
	const here = { lang: 'en-US', timeZone };

	/** Every moment the words are others, found by looking each second, and by waiting as told. */
	function changes(at: number, from: number, to: number, step: number, options: Options) {
		const looked: string[] = [];
		const waited: string[] = [];
		for (let moment = from; moment <= to; moment += step) {
			const { text } = sayTime(at, moment, options);
			if (text !== looked.at(-1)?.slice(25))
				looked.push(`${new Date(moment).toISOString()} ${text}`);
		}
		let count = 0;
		for (let moment = from; moment <= to; count += 1) {
			const { text, lasts } = sayTime(at, moment, options);
			if (text !== waited.at(-1)?.slice(25))
				waited.push(`${new Date(moment).toISOString()} ${text}`);
			moment += lasts;
		}
		return { looked, waited, count };
	}

	// Not on a whole hour, as the clock is looked at once an hour, and at midnight.
	const at = Date.parse('2028-02-10T12:17:00Z');

	/** What waiting finds otherwise than looking does: no change later, nor over one look before it. */
	function missed(first: number, last: number, step: number, options: Partial<Options> = {}) {
		const { looked, waited } = changes(at, at - last, at - first, step, { ...here, ...options });
		const moment = (said = '') => Date.parse(said.slice(0, 24));
		expect(looked.length).toBeGreaterThan(1);
		expect(waited.map((said) => said.slice(25))).toEqual(looked.map((said) => said.slice(25)));
		return waited.filter((said, index) => {
			const ahead = moment(looked[index]) - moment(said);
			return ahead < 0 || ahead > step;
		});
	}

	it.each([
		['the last two minutes', -2 * MINUTE, 0, SECOND],
		['the next three minutes', 0, 3 * MINUTE, SECOND],
		['the last day', -26 * HOUR, -2 * MINUTE, MINUTE],
		['the next day', 2 * MINUTE, 26 * HOUR, MINUTE],
		['the last month', -32 * DAY, -2 * HOUR, 5 * MINUTE],
		['the next month', 2 * HOUR, 32 * DAY, 5 * MINUTE]
	])('in %s', (_, first, last, step) => {
		expect(missed(first, last, step)).toEqual([]);
		if (step > SECOND) expect(missed(first, last, step, { format: 'micro' })).toEqual([]);
	});

	it.each(['duration', 'elapsed', 'micro'] as const)('with the format %s', (format) => {
		expect(missed(-3 * MINUTE, 3 * MINUTE, SECOND, { format })).toEqual([]);
		expect(missed(-4 * DAY, -3 * DAY, MINUTE, { format, precision: 'minute' })).toEqual([]);
		expect(missed(3 * DAY, 4 * DAY, MINUTE, { format, precision: 'minute' })).toEqual([]);
	});

	it('to the minute', () => {
		expect(missed(-5 * MINUTE, 5 * MINUTE, SECOND, { precision: 'minute' })).toEqual([]);
	});

	it('up to a threshold in the middle of an hour', () => {
		const options = { threshold: 'P3DT12H30M' } as const;
		expect(missed(-4 * DAY, -3 * DAY, MINUTE, options)).toEqual([]);
		expect(missed(3 * DAY, 4 * DAY, MINUTE, options)).toEqual([]);
	});

	it('until midnight in their time zone', () => {
		const options = { format: 'datetime', absoluteFormat: 'compact', lang: 'en-US' } as const;
		const berlin = { ...options, timeZone: 'Europe/Berlin' };
		const { text, lasts } = sayTime(now - HOUR, now, berlin);
		expect(text).toBe('today at 10:17 PM');
		expect(new Date(now + lasts).toISOString()).toBe('2028-02-29T23:00:00.000Z');
		expect(sayTime(now - HOUR, now + lasts, berlin).text).toBe('Feb 29, 2028');
	});

	it('for an hour at the most', () => {
		const { lasts } = sayTime(at, now, { ...inEnglish, format: 'datetime' });
		expect(lasts).toBe(HOUR);
	});

	it('without being looked at more than once a minute after the first, and an hour after a day', () => {
		expect(sayTime(at, at + 3 * DAY, here).lasts).toBe(HOUR);
		const { count } = changes(at, at + HOUR, at + 2 * HOUR, HOUR, here);
		expect(count).toBe(61);
		const span = { ...here, format: 'duration', precision: 'minute' } as const;
		expect(changes(at, at + HOUR, at + 2 * HOUR, HOUR, span).count).toBe(61);
	});
});
