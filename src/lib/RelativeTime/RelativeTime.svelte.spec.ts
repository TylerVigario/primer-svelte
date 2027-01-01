// @primer/react 38.50.0's own tests of RelativeTime (packages/react/src/RelativeTime/
// RelativeTime.test.tsx), case by case, on a time element, and tests of what departs from it. The
// words themselves are tested beside GitHub's own element in RelativeTimeWords.svelte.spec.ts.
import { createRawSnippet, flushSync, hydrate, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import serverMarkup from '../../testing/RelativeTime.server.txt?raw';
import { servedAt, times } from '../../testing/RelativeTimes.js';
import RelativeTime from './RelativeTime.svelte';
import RelativeTimeServed from './RelativeTimeServed.test.svelte';
import type { RelativeTimeUpdatedEvent } from './RelativeTimeUpdatedEvent.js';
import type { RelativeTimeProps } from './types.js';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const now = Date.parse('2026-11-03T16:04:00.000Z');

const root = document.documentElement;

const html = (markup: string) => createRawSnippet(() => ({ render: () => markup }));
const from = (distance: number) => ({ date: new Date(Date.now() + distance) });

async function draw(props: RelativeTimeProps) {
	const { container, rerender } = await render(RelativeTime, props);
	const time = container.querySelector('time');
	if (!time) throw new Error('There is no time');
	return { time, rerender };
}

/** Lets the time go by, and what waits for it run. */
async function goBy(time: number) {
	vi.advanceTimersByTime(time);
	await tick();
}

beforeEach(() => {
	vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'], now });
	root.lang = 'en-US';
	root.setAttribute('time-zone', 'UTC');
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
	for (const name of ['dir', 'lang', 'time-zone', 'hour-cycle', 'data-prefers-absolute-time']) {
		root.removeAttribute(name);
		document.body.removeAttribute(name);
	}
});

describe("Primer's own tests", () => {
	const date = new Date('2024-03-07T12:22:48.123Z');

	it('renders a <time>', async () => {
		const { time } = await draw({});
		expect(time.textContent).toBe('');
		expect(time.hasAttribute('datetime')).toBe(false);
		expect(time.hasAttribute('title')).toBe(false);
	});

	it('implements className', async () => {
		const { time } = await draw({ class: 'own' });
		expect(time.classList.contains('own')).toBe(true);
	});

	it('renders data-component attribute', async () => {
		const { time } = await draw({ date });
		expect(time.dataset.component).toBe('RelativeTime');
	});

	it('renders a date inside', async () => {
		const { time } = await draw({ date });
		expect(time.textContent).toBe('on Mar 7, 2024');
		expect(time.dateTime).toBe('2024-03-07T12:22:48.123Z');
	});

	it('renders a datetime inside, before a date', async () => {
		const { time } = await draw({ datetime: date.toJSON(), date: new Date(now) });
		expect(time.textContent).toBe('on Mar 7, 2024');
		expect(time.dateTime).toBe('2024-03-07T12:22:48.123Z');
	});

	it('has the whole date and time as its title, and none if noTitle={true}', async () => {
		const { time, rerender } = await draw({ date });
		expect(time.title).toBe('Mar 7, 2024, 12:22 PM UTC');
		// Primer's keeps the one it has.
		await rerender({ noTitle: true });
		expect(time.hasAttribute('title')).toBe(false);
		await rerender({ title: 'In March' });
		expect(time.title).toBe('In March');
		await rerender({ title: undefined, noTitle: false });
		expect(time.title).toBe('Mar 7, 2024, 12:22 PM UTC');
	});

	it('sets the hour cycle without replacing the element', async () => {
		root.setAttribute('hour-cycle', 'h12');
		const { time, rerender } = await draw({
			datetime: '2026-11-03T15:04:00.000Z',
			format: 'datetime',
			hourCycle: 'h23',
			hour: 'numeric',
			minute: '2-digit'
		});
		expect(time.textContent).toContain('15:04');
		expect(time.title).toContain('15:04');
		await rerender({ hourCycle: undefined });
		expect(time.textContent).toContain('3:04 PM');
		expect(time.title).toContain('3:04 PM');
		expect(time.isConnected).toBe(true);
	});

	it('updates and restores absolute text', async () => {
		const { time, rerender } = await draw({
			datetime: '2026-11-03T15:04:00.000Z',
			format: 'datetime',
			hourCycle: 'h23',
			prefix: 'Uploaded:',
			hour: 'numeric',
			minute: '2-digit',
			timeZoneName: 'short'
		});
		const standard = time.textContent;
		const { title } = time;
		expect(standard).toContain('Uploaded:');
		expect(title).toContain('15:04 UTC');
		await rerender({ absoluteFormat: 'compact' });
		expect(time.textContent).toBe('today at 3:04 PM');
		expect(time.title).toBe(title);
		await rerender({ absoluteFormat: undefined });
		expect(time.textContent).toBe(standard);
		expect(time.title).toBe(title);
	});

	it.each([
		{ format: 'relative', title: 'Uploaded earlier' },
		{ format: 'relative', noTitle: true },
		{ format: 'micro', noTitle: true }
	] as const)(
		'renders a compact date when absolute time is preferred: $format, $title',
		async (own) => {
			document.body.setAttribute('data-prefers-absolute-time', 'true');
			const { time } = await draw({
				datetime: '2026-11-02T15:04:00.000Z',
				absoluteFormat: 'compact',
				...own
			});
			expect(time.textContent).toBe('Nov 2, 2026');
			expect(time.getAttribute('title')).toBe('title' in own ? own.title : null);
		}
	);

	it.each([
		['relative', '1 hour ago'],
		['duration', '1 hour'],
		['micro', '1h']
	] as const)('does not force absolute output in %s mode', async (format, text) => {
		const { time } = await draw({ ...from(-HOUR), format, absoluteFormat: 'compact' });
		expect(time.textContent).toBe(text);
	});
});

describe('RelativeTime keeps up with the clock', () => {
	it('each second of the first minute, and each minute from there', async () => {
		const { time } = await draw(from(-5 * SECOND));
		expect(time.textContent).toBe('now');
		await goBy(5 * SECOND);
		expect(time.textContent).toBe('10 seconds ago');
		await goBy(SECOND);
		expect(time.textContent).toBe('11 seconds ago');
		await goBy(44 * SECOND);
		expect(time.textContent).toBe('1 minute ago');
		await goBy(5 * MINUTE);
		expect(time.textContent).toBe('6 minutes ago');
		await goBy(DAY);
		expect(time.textContent).toBe('yesterday');
	});

	// Primer's says "in 1 hour" until five minutes before.
	it('as an hour to come is less than one', async () => {
		const { time } = await draw(from(65 * MINUTE));
		expect(time.textContent).toBe('in 1 hour');
		await goBy(50 * MINUTE);
		expect(time.textContent).toBe('in 15 minutes');
		await goBy(9 * MINUTE);
		expect(time.textContent).toBe('in 6 minutes');
		await goBy(6 * MINUTE);
		expect(time.textContent).toBe('now');
	});

	it('as an hour gone by is two', async () => {
		const { time } = await draw(from(-110 * MINUTE));
		expect(time.textContent).toBe('1 hour ago');
		await goBy(5 * MINUTE);
		expect(time.textContent).toBe('2 hours ago');
	});

	it('at midnight, in its time zone', async () => {
		const { time } = await draw({ ...from(-26 * HOUR), timeZone: 'America/Los_Angeles' });
		expect(time.textContent).toBe('yesterday');
		// It is 8:04 there.
		await goBy(15 * HOUR + 55 * MINUTE);
		expect(time.textContent).toBe('yesterday');
		await goBy(MINUTE);
		expect(time.textContent).toBe('2 days ago');
	});

	it('past the days it says relative to now, and into them', async () => {
		const past = await draw(from(-2 * DAY));
		await goBy(28 * DAY);
		expect(past.time.textContent).toBe('on Nov 1');
		const next = await draw(from(30 * DAY + HOUR));
		expect(next.time.textContent).toBe('on Dec 31');
		await goBy(HOUR + 1);
		expect(next.time.textContent).toBe('in 30 days');
	});

	it('as another year begins', async () => {
		const { time } = await draw({ datetime: '2026-06-01T12:00:00Z' });
		expect(time.textContent).toBe('on Jun 1');
		await goBy(Date.parse('2027-01-01T00:00:00Z') - now);
		expect(time.textContent).toBe('on Jun 1, 2026');
	});

	it('from the moment of a new date, and not of the last look', async () => {
		const { time, rerender } = await draw(from(-3 * HOUR));
		vi.setSystemTime(now + 10 * MINUTE);
		await rerender({ date: new Date(now + 5 * MINUTE) });
		expect(time.textContent).toBe('5 minutes ago');
	});

	it('until it goes', async () => {
		const { rerender } = await draw(from(-3 * HOUR));
		expect(vi.getTimerCount()).toBe(1);
		await rerender({ date: new Date(now - 2 * HOUR) });
		expect(vi.getTimerCount()).toBe(1);
		await rerender({ date: undefined });
		expect(vi.getTimerCount()).toBe(0);
		await draw(from(-3 * HOUR));
		cleanup();
		expect(vi.getTimerCount()).toBe(0);
	});

	it('and tells of each change of the words or the title, but not of the first', async () => {
		const told: RelativeTimeUpdatedEvent[] = [];
		const heard = vi.fn();
		document.addEventListener('relative-time-updated', heard);
		onTestFinished(() => document.removeEventListener('relative-time-updated', heard));
		const onRelativeTimeUpdated = (event: RelativeTimeUpdatedEvent) => void told.push(event);
		const { time, rerender } = await draw({ ...from(-30 * MINUTE), onRelativeTimeUpdated });
		expect(told).toEqual([]);
		await goBy(MINUTE);
		expect(told).toHaveLength(1);
		expect(told[0]).toMatchObject({
			type: 'relative-time-updated',
			composed: true,
			oldText: '30 minutes ago',
			newText: '31 minutes ago',
			oldTitle: 'Nov 3, 2026, 3:34 PM UTC',
			newTitle: 'Nov 3, 2026, 3:34 PM UTC'
		});
		expect(told[0]?.target).toBe(time);
		expect(heard).toHaveBeenCalledTimes(1);
		await rerender({ noTitle: true });
		expect(told).toHaveLength(2);
		expect(told[1]).toMatchObject({ newText: '31 minutes ago', newTitle: '' });
		await rerender({ class: 'own' });
		expect(told).toHaveLength(2);
	});
});

describe('RelativeTime without a date', () => {
	// Primer's throws, and the whole of what it is in goes.
	it('says nothing of one that is none, and warns', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { time, rerender } = await draw({ datetime: 'some day' });
		expect(time.textContent).toBe('');
		expect(time.hasAttribute('datetime')).toBe(false);
		expect(warn.mock.calls).toEqual([['Warning:', 'RelativeTime: "some day" isn\'t a date.']]);
		await rerender({ datetime: undefined, date: new Date(NaN) });
		expect(time.textContent).toBe('');
		await rerender({ datetime: '', date: new Date(now - HOUR) });
		expect(time.textContent).toBe('1 hour ago');
	});

	// Primer's goes on saying the last one.
	it.each([undefined, null])('says nothing once it is taken away: %s', async (date) => {
		const { time, rerender } = await draw(from(-3 * HOUR));
		expect(time.textContent).toBe('3 hours ago');
		await rerender({ date });
		expect(time.textContent).toBe('');
		expect(time.hasAttribute('datetime')).toBe(false);
		expect(time.hasAttribute('title')).toBe(false);
	});

	it('shows its content, and the words in its place once it has one', async () => {
		const { time, rerender } = await draw({ children: html('<i>Not yet</i>') });
		expect(time.textContent).toBe('Not yet');
		await rerender(from(-3 * HOUR));
		expect(time.textContent).toBe('3 hours ago');
		await rerender({ date: null });
		expect(time.textContent).toBe('Not yet');
	});
});

describe('RelativeTime, where it is', () => {
	it('has the language, the time zone and the hours of the closest element that says them', async () => {
		root.setAttribute('hour-cycle', 'h12');
		const around = document.body.appendChild(document.createElement('div'));
		onTestFinished(() => around.remove());
		around.lang = 'de';
		around.setAttribute('time-zone', 'Europe/Berlin');
		around.setAttribute('hour-cycle', 'h23');
		const told = vi.fn();
		const props = { ...from(-3 * HOUR), onRelativeTimeUpdated: told };
		await render(RelativeTime, { target: around, props });
		const time = around.querySelector('time');
		expect(time?.textContent).toBe('vor 3 Stunden');
		expect(time?.title).toBe('3. Nov. 2026, 14:04 MEZ');
		expect(told).not.toHaveBeenCalled();
	});

	it('has its own before those', async () => {
		const { time } = await draw({
			...from(-3 * HOUR),
			lang: 'fr',
			timeZone: 'Asia/Tokyo',
			hourCycle: 'h23'
		});
		expect(time.textContent).toBe('il y a 3 heures');
		expect(time.title).toMatch(/22:04/);
		expect(time.lang).toBe('fr');
	});

	it('has another language, time zone or hours as it is given them', async () => {
		const { time, rerender } = await draw({ ...from(-3 * HOUR), lang: 'fr', hourCycle: 'h12' });
		expect(time.textContent).toBe('il y a 3 heures');
		await rerender({ lang: 'de' });
		expect(time.textContent).toBe('vor 3 Stunden');
		await rerender({ lang: 'en-US', timeZone: 'Asia/Tokyo' });
		expect(time.title).toBe('Nov 3, 2026, 10:04 PM GMT+9');
		await rerender({ hourCycle: 'h23' });
		expect(time.title).toBe('Nov 3, 2026, 22:04 GMT+9');
	});

	it("has the page's in a shadow root, which the closest element can't be found from", async () => {
		const host = document.body.appendChild(document.createElement('div'));
		onTestFinished(() => host.remove());
		const target = host.attachShadow({ mode: 'open' }).appendChild(document.createElement('div'));
		root.lang = 'de';
		await render(RelativeTime, { target, props: from(-3 * HOUR) });
		expect(target.querySelector('time')?.textContent).toBe('vor 3 Stunden');
		expect(target.querySelector('time')?.title).toContain('UTC');
	});

	it('follows the page as it changes, each of the things it reads of it by itself', async () => {
		root.setAttribute('hour-cycle', 'h12');
		const { time } = await draw(from(-45 * DAY));
		expect(time.textContent).toBe('on Sep 19');
		expect(time.title).toBe('Sep 19, 2026, 4:04 PM UTC');
		root.setAttribute('hour-cycle', 'h23');
		await expect.poll(() => time.title).toBe('Sep 19, 2026, 16:04 UTC');
		root.setAttribute('time-zone', 'Asia/Tokyo');
		await expect.poll(() => time.title).toBe('Sep 20, 2026, 01:04 GMT+9');
		root.lang = 'de';
		await expect.poll(() => time.textContent).toBe('20. Sept.');
	});

	it.each(['the page', 'its body'])('says dates where %s asks for them', async (where) => {
		root.setAttribute('hour-cycle', 'h12');
		const element = where === 'the page' ? root : document.body;
		const { time } = await draw(from(-3 * HOUR));
		element.setAttribute('data-prefers-absolute-time', 'true');
		await expect.poll(() => time.textContent).toBe('Today 1:04 PM UTC');
		element.setAttribute('data-prefers-absolute-time', 'false');
		await expect.poll(() => time.textContent).toBe('3 hours ago');
	});

	it('looks at the page once for all of them, and no longer once the last has gone', async () => {
		const observe = vi.spyOn(MutationObserver.prototype, 'observe');
		const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
		const looksAt = (element: Element) => observe.mock.calls.filter(([of]) => of === element);
		const first = await render(RelativeTime, from(-3 * HOUR));
		await draw(from(-2 * HOUR));
		expect(looksAt(root)).toHaveLength(1);
		expect(looksAt(document.body)).toHaveLength(1);
		disconnect.mockClear();
		await first.unmount();
		await Promise.resolve();
		expect(disconnect).not.toHaveBeenCalled();
		cleanup();
		await expect.poll(() => disconnect.mock.calls.length).toBe(1);
	});

	// Primer's throws.
	it('passes over a time zone, a language or hours it does not know, and warns of the zone once', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		root.setAttribute('hour-cycle', 'h99');
		const { time } = await draw({ ...from(-3 * HOUR), timeZone: 'Mars/Base', lang: 'not a one' });
		expect(time.textContent?.length).toBeGreaterThan(2);
		expect(time.title).toContain('2026');
		await goBy(2 * HOUR);
		expect(warn.mock.calls).toEqual([
			['Warning:', 'RelativeTime: there is no time zone "Mars/Base" here.']
		]);
	});

	// Primer's has the 3 of "3 hours ago" last.
	it('keeps the direction of its words in a right-to-left page, and the other way round', async () => {
		/** How far from the left each end of some of the words is. */
		const place = (time: HTMLTimeElement, words: string) => {
			const text =
				time.firstChild?.nodeType === Node.TEXT_NODE ? time.firstChild : time.childNodes[1];
			const range = document.createRange();
			const start = text?.textContent?.indexOf(words) ?? -1;
			if (!text || start < 0) throw new Error(`There is no ${words}`);
			range.setStart(text, start);
			range.setEnd(text, start + words.length);
			return range.getBoundingClientRect().left;
		};
		root.dir = 'rtl';
		const english = await draw(from(-3 * HOUR));
		expect(place(english.time, '3')).toBeLessThan(place(english.time, 'hours'));
		await english.rerender({ dir: 'rtl' });
		expect(place(english.time, '3')).toBeGreaterThan(place(english.time, 'hours'));
		root.dir = 'ltr';
		const hebrew = await draw({ ...from(-3 * HOUR), lang: 'he' });
		expect(hebrew.time.textContent).toBe('לפני 3 שעות');
		expect(place(hebrew.time, 'לפני')).toBeGreaterThan(place(hebrew.time, 'שעות'));
	});

	it('has digits of one width for a span of time, which a class of its own can change', async () => {
		const style = async (props: RelativeTimeProps) =>
			getComputedStyle((await draw({ ...from(-3 * HOUR), ...props })).time).fontVariantNumeric;
		expect(await style({ format: 'duration' })).toBe('tabular-nums');
		expect(await style({ format: 'elapsed' })).toBe('tabular-nums');
		expect(await style({ format: 'relative' })).toBe('normal');
		expect(await style({})).toBe('normal');
	});
});

describe('RelativeTime, from a server', () => {
	it('has the words of now once the page hydrates, in the same elements', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.setSystemTime(servedAt);
		const target = document.body.appendChild(document.createElement('div'));
		target.innerHTML = serverMarkup;
		const before = [...target.querySelectorAll('time')];
		const sent = before.map((time) => time.textContent);
		expect(sent).toEqual([
			'1 hour ago',
			'vor 1 Stunde',
			'on Mar 6, 2024',
			'on Mar 7, 2024',
			'1 hour, 30 minutes',
			'',
			'',
			'November 3, 2026'
		]);
		const titles = before.map((time) => time.title);
		const app = hydrate(RelativeTimeServed, { target, props: { times } });
		onTestFinished(async () => {
			await unmount(app);
			target.remove();
		});
		flushSync();
		const after = [...target.querySelectorAll('time')];
		expect(after).toEqual(before);
		expect(after.map((time) => time.title)).toEqual(titles);
		expect(after.map((time) => time.textContent)).toEqual([...sent.slice(0, -1), '1 hour ago']);
		expect(warn.mock.calls).toEqual([['Warning:', 'RelativeTime: "some day" isn\'t a date.']]);
	});

	it('has other words where time has gone by', () => {
		const target = document.body.appendChild(document.createElement('div'));
		vi.setSystemTime(servedAt + DAY);
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		target.innerHTML = serverMarkup;
		const app = hydrate(RelativeTimeServed, { target, props: { times } });
		onTestFinished(async () => {
			await unmount(app);
			target.remove();
		});
		flushSync();
		const [first, second] = target.querySelectorAll('time');
		expect([first?.textContent, second?.textContent]).toEqual(['yesterday', 'gestern']);
	});
});
