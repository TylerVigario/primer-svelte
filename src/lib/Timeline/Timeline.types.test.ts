// @primer/react 38.50.0's type tests of Timeline (packages/react/src/Timeline/__tests__/Timeline.types.test.tsx),
// as calls that svelte-check checks the way it checks one drawn in markup.
import type { ComponentInternals } from 'svelte';
import { expectTypeOf } from 'vitest';
import { Timeline } from './index.js';
import type {
	TimelineBadgeProps,
	TimelineBreakProps,
	TimelineItemProps,
	TimelineProps
} from './types.js';

declare const internal: ComponentInternals;

export function shouldTypeItsRefs() {
	expectTypeOf<TimelineProps['ref']>().toEqualTypeOf<HTMLOListElement | null | undefined>();
	expectTypeOf<TimelineItemProps['ref']>().toEqualTypeOf<HTMLLIElement | null | undefined>();
	expectTypeOf<TimelineBreakProps['ref']>().toEqualTypeOf<HTMLLIElement | null | undefined>();
	expectTypeOf<TimelineBadgeProps>().not.toHaveProperty('ref');
}

export function shouldKeepItsRoles() {
	expectTypeOf<TimelineProps>().not.toHaveProperty('role');
	expectTypeOf<TimelineBreakProps>().not.toHaveProperty('role');
}

export function shouldAcceptCallWithNoProps() {
	return [
		Timeline(internal, {}),
		Timeline.Item(internal, {}),
		Timeline.Avatar(internal, {}),
		Timeline.Badge(internal, {}),
		Timeline.Body(internal, {}),
		Timeline.Break(internal, {}),
		Timeline.Actions(internal, {})
	];
}

export function shouldAcceptClipSidebarValues() {
	return [
		Timeline(internal, { clipSidebar: true }),
		Timeline(internal, { clipSidebar: false }),
		Timeline(internal, { clipSidebar: 'start' }),
		Timeline(internal, { clipSidebar: 'end' }),
		Timeline(internal, { clipSidebar: 'both' }),
		// @ts-expect-error invalid string value should not be accepted
		Timeline(internal, { clipSidebar: 'invalid' })
	];
}

export function shouldNotAcceptInvalidVariants() {
	// @ts-expect-error the variants are Primer's
	return Timeline.Badge(internal, { variant: 'blue' });
}

export function shouldNotAcceptSystemProps() {
	return [
		// @ts-expect-error system props should not be accepted
		Timeline(internal, { backgroundColor: 'red' }),
		// @ts-expect-error system props should not be accepted
		Timeline.Item(internal, { backgroundColor: 'orange' }),
		// @ts-expect-error system props should not be accepted
		Timeline.Badge(internal, { backgroundColor: 'yellow' }),
		// @ts-expect-error system props should not be accepted
		Timeline.Body(internal, { backgroundColor: 'green' }),
		// @ts-expect-error system props should not be accepted
		Timeline.Break(internal, { backgroundColor: 'blue' })
	];
}
