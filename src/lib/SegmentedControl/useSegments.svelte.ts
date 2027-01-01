import { BROWSER } from 'esm-env';
import { SvelteMap } from 'svelte/reactivity';
import type {
	Segment,
	SegmentedControlPart,
	SegmentedControlParts
} from './SegmentedControlContext.js';

interface SegmentsSettings {
	/** The value of the segment that is selected, which it changes. */
	value: string | undefined;
	readonly onchange: ((selectedIndex: number) => void) | undefined;
	/** The parts as they are first drawn. */
	readonly first: SegmentedControlPart[] | undefined;
}

/** Which segments a SegmentedControl has, and which of them is selected. */
export function useSegments(settings: SegmentsSettings) {
	const parts = new SvelteMap<Element, SegmentedControlPart>();
	/** The items of the list in the order of the page, once they are drawn. */
	let items = $state.raw<Element[]>();

	const listParts = () =>
		items ? items.flatMap((item) => parts.get(item) ?? []) : (settings.first ?? []);
	const listSegments = () => listParts().filter((part): part is Segment => part.kind === 'segment');

	const all = $derived(listParts());
	const segments = $derived(listSegments());

	// The value that it gave its binding itself, which says no more than its choice does.
	let ownValue = $state.raw<string>();
	const getAppValue = () => (settings.value === ownValue ? undefined : settings.value);

	// As Primer's: the app has the say with a `selected` and an `onchange`. A `value` takes the place of them.
	const isControlled = $derived(
		settings.value === undefined &&
			settings.onchange !== undefined &&
			segments.some((segment) => segment.selected !== undefined) &&
			segments.every((segment) => segment.defaultSelected === undefined)
	);
	const given = $derived(segments.find((segment) => segment.selected));
	// The segment that was selected last. The app's word counts from when it changes it.
	let chosen = $derived(given);

	function findSelected(among: Segment[], last?: Segment) {
		const value = getAppValue();
		if (value !== undefined) return among.find((segment) => segment.value === value);
		if (last && among.includes(last)) return last;
		return (
			among.find((segment) => segment.selected) ??
			// One that is drawn again.
			among.find((segment) => ownValue !== undefined && segment.value === ownValue) ??
			among.find((segment) => segment.defaultSelected) ??
			among.at(0)
		);
	}
	const selected = $derived(findSelected(segments, isControlled ? undefined : chosen));
	// On the server a derived value stays as it was before the parts were drawn.
	const getSelected = () => (BROWSER ? selected : findSelected(listSegments()));

	// So that it stays selected as others are added before it.
	$effect(() => {
		if (getAppValue() !== undefined) ownValue = undefined;
		if (!isControlled && selected) take(selected);
	});

	function take(segment: Segment) {
		chosen = segment;
		if (segment.value === settings.value) return;
		ownValue = segment.value;
		settings.value = segment.value;
	}

	function select(segment: Segment) {
		if (segment === selected) return;
		const index = segments.indexOf(segment);
		if (!isControlled) take(segment);
		settings.onchange?.(index);
	}

	let list: Element | undefined;

	return {
		/** The parts in the order of the page. */
		get all() {
			return all;
		},
		get selected() {
			return getSelected();
		},
		/** The button of the segment that is selected. */
		get selectedButton() {
			const item = items?.find((item) => selected && parts.get(item) === selected);
			return item?.querySelector('button');
		},
		isSelected(segment, firstPlace) {
			return getSelected() === (items ? segment : settings.first?.[firstPlace]);
		},
		select,
		add(item, part) {
			parts.set(item, part);
			// Before the browser draws it, so that it doesn't show without a segment that is selected.
			if (list) items = [...list.children];
			return () => parts.delete(item);
		},
		/** Attaches to the list. */
		follow: (drawn: Element) => {
			list = drawn;
			items = [...drawn.children];
			const observer = new MutationObserver(() => {
				items = [...drawn.children];
				// What shows which one is selected goes to its new place at once. It moves there as another is.
				drawn.setAttribute('data-disable-knob-transition', '');
				void getComputedStyle(drawn, '::before').left;
				drawn.removeAttribute('data-disable-knob-transition');
			});
			observer.observe(drawn, { childList: true });
			return () => observer.disconnect();
		}
	} satisfies SegmentedControlParts & Record<string, unknown>;
}
