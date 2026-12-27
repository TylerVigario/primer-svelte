// Checked by svelte-check, not run.
import type { ComponentInternals } from 'svelte';
import Announce from './Announce.svelte';
import AriaAlert from './AriaAlert.svelte';
import AriaStatus from './AriaStatus.svelte';

declare const internal: ComponentInternals;

export function takeTheAttributesOfTheElementNamed() {
	Announce(internal, { title: 'Title', politeness: 'assertive', delayMs: 100 });
	Announce(internal, { as: 'label', for: 'field' });
	AriaStatus(internal, { as: 'label', for: 'field', announceOnShow: true, delayMs: 100 });
	AriaAlert(internal, { as: 'label', for: 'field', announceOnShow: false });
}

export function doNotTakeTheAttributesOfAnother() {
	// @ts-expect-error -- a div has no for
	Announce(internal, { for: 'field' });
	// @ts-expect-error -- a span has no for
	AriaStatus(internal, { as: 'span', for: 'field' });
}

export function haveTheirOwnPoliteness() {
	// @ts-expect-error -- always polite
	AriaStatus(internal, { politeness: 'assertive' });
	// @ts-expect-error -- always assertive
	AriaAlert(internal, { politeness: 'polite' });
	// @ts-expect-error -- said at once
	AriaAlert(internal, { delayMs: 100 });
}
