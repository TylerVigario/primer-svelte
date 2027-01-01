<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/RelativeTime/RelativeTime.tsx, in github.com/primer/react, and from what it
	draws, the element of @github/relative-time-element 5.5.0 (MIT, see LICENSE-RELATIVE-TIME).

	It departs from Primer only in that (the issues are primer/react's, or the element's own, in
	github/relative-time-element):
	- it is a time element whose words Svelte draws, where Primer's is GitHub's custom element, which
	  draws them in a shadow root and can't on a server. A server sends the words too, in lang and
	  timeZone, or English and UTC.
	- it says another thing as soon as it is another thing, where Primer's looks at the clock once an
	  hour, and says "in 1 hour" when six minutes are left (the element's issue 436).
	- a datetime that isn't a date is as none, where Primer's throws and the whole of what it is in
	  goes (primer/react issue 9646).
	- nothing stays once the date is taken away, where Primer's goes on saying the last one
	  (primer/react issue 9647).
	- its words keep their own direction, where Primer's "3 hours ago" has its 3 last in a
	  right-to-left page (the element's issue 437).
	- a time zone the browser doesn't know is passed over, where Primer's throws (the element's issue
	  427 is on what comes of that), and a date in another language than English has no "on" before
	  it (its issue 255).
	- the title goes as noTitle is turned on, which the element does on its main branch.
	- it follows the page's lang, time-zone, hour-cycle and data-prefers-absolute-time as they change,
	  where Primer's reads them the next time it looks at the clock.
	- onRelativeTimeUpdated isn't called for the first words.
	- timeZone is a prop, and its ref is a bindable prop, where React forwards a ref.
-->
<!--
	@component
	A time said as how long ago it was, or how long until it, which keeps up with the clock: "3 hours
	ago". Past 30 days, it is the date. The whole date and time are in its `title`, which neither a
	keyboard nor a screen reader reaches: give them another way to it.
-->
<script lang="ts">
	import { BROWSER } from 'esm-env';
	import { warning } from '../internal/utils/warning.js';
	import { followPage, prefersAbsolute } from './page.js';
	import { RelativeTimeUpdatedEvent } from './RelativeTimeUpdatedEvent.js';
	import { knownHourCycle, knownLanguage, knownTimeZone, sayTime } from './sayTime.js';
	import type { RelativeTimeProps } from './types.js';

	let {
		absoluteFormat,
		children,
		class: className,
		date,
		datetime,
		day,
		dir = 'auto',
		format,
		formatStyle,
		hour,
		hourCycle,
		lang,
		minute,
		month,
		noTitle = false,
		onRelativeTimeUpdated,
		precision,
		prefix,
		ref = $bindable(),
		second,
		tense,
		threshold,
		timeZone,
		timeZoneName,
		title,
		weekday,
		year,
		...rest
	}: RelativeTimeProps = $props();

	const at = $derived.by(() => {
		const time = datetime ? Date.parse(datetime) : (date?.getTime() ?? NaN);
		warning(datetime && Number.isNaN(time), `RelativeTime: "${datetime}" isn't a date.`);
		return Number.isNaN(time) ? undefined : time;
	});

	let drawn = $state.raw<HTMLTimeElement | null>();

	/** What the closest element with the attribute says, and the page's own where none is around. */
	const around = (name: string) =>
		drawn?.closest(`[${name}]`)?.getAttribute(name) || document.documentElement.getAttribute(name);

	function surroundings() {
		if (!BROWSER) {
			return {
				lang: knownLanguage(lang) ?? 'en',
				timeZone: knownTimeZone(timeZone) ?? 'UTC',
				hourCycle
			};
		}
		followPage();
		return {
			lang: knownLanguage(lang || around('lang')),
			timeZone: knownTimeZone(timeZone || around('time-zone')),
			hourCycle: knownHourCycle(hourCycle ?? around('hour-cycle')),
			prefersAbsolute: prefersAbsolute()
		};
	}

	// How often the clock was looked at for the words to change.
	let looks = $state(0);

	const said = $derived.by(() => {
		void looks;
		if (at === undefined) return undefined;
		return sayTime(at, Date.now(), {
			absoluteFormat,
			day,
			format,
			formatStyle,
			hour,
			minute,
			month,
			precision,
			prefix,
			second,
			tense,
			threshold,
			timeZoneName,
			weekday,
			year,
			...surroundings()
		});
	});

	$effect(() => {
		if (!said) return;
		const timer = setTimeout(() => looks++, said.lasts);
		return () => clearTimeout(timer);
	});

	const shownTitle = $derived(title ?? (noTitle ? undefined : said?.title));

	let last: { text: string; title: string } | undefined;
	$effect(() => {
		const next = { text: said?.text ?? '', title: shownTitle ?? '' };
		if (last && (last.text !== next.text || last.title !== next.title)) {
			drawn?.dispatchEvent(
				new RelativeTimeUpdatedEvent(last.text, next.text, last.title, next.title)
			);
		}
		last = next;
	});

	const getRef = () => ref;
	const setRef = (element: HTMLTimeElement | null | undefined) => (ref = drawn = element);
</script>

<time
	bind:this={getRef, setRef}
	{...{ 'onrelative-time-updated': onRelativeTimeUpdated }}
	{...rest}
	class={[className, (format === 'duration' || format === 'elapsed') && 'Ticking']}
	{dir}
	{lang}
	datetime={at === undefined ? undefined : new Date(at).toISOString()}
	title={shownTitle}
	data-component="RelativeTime"
>
	{#if children && !(BROWSER && said)}{@render children()}{:else}{said?.text}{/if}
</time>

<style>
	/* So that a count doesn't move what is beside it. */
	.Ticking {
		font-variant-numeric: tabular-nums;
	}
</style>
