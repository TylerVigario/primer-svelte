// @primer/react 38.50.0's type tests of SegmentedControl, as calls that svelte-check checks the way it checks
// one drawn in markup, and what the port's types say beyond them.
import type { ComponentInternals, Snippet } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import { expectTypeOf } from 'vitest';
import { SegmentedControl } from './index.js';
import type {
	SegmentedControlActionProps,
	SegmentedControlButtonProps,
	SegmentedControlIconButtonProps,
	SegmentedControlProps
} from './types.js';

declare const internal: ComponentInternals;
declare const icon: Snippet;
declare const clicked: MouseEventHandler<HTMLButtonElement>;

export function shouldAcceptCallWithNoProps() {
	return [
		SegmentedControl(internal, {}),
		SegmentedControl.Button(internal, {}),
		SegmentedControl.Divider(internal, {})
	];
}

export function shouldNotAcceptSystemProps() {
	return [
		// @ts-expect-error system props should not be accepted
		SegmentedControl(internal, { backgroundColor: 'maroon' }),
		// @ts-expect-error system props should not be accepted
		SegmentedControl.Button(internal, { backgroundColor: 'thistle' })
	];
}

export function shouldTakeVariantsByWidth() {
	const props: SegmentedControlProps[] = [
		{ 'aria-label': 'File view', value: 'raw', size: 'small', fullWidth: true, action: icon },
		{ 'aria-labelledby': 'heading', variant: 'subtle', class: 'mine', id: 'views' },
		{ variant: { narrow: 'dropdown', regular: 'hideLabels', wide: 'default' } },
		{ fullWidth: { narrow: true, regular: false } },
		// @ts-expect-error a menu is for some widths only
		{ variant: 'dropdown' },
		// @ts-expect-error the sizes are Primer's
		{ size: 'large' }
	];
	return props;
}

export function shouldSayWhichSegmentIsSelected() {
	expectTypeOf<SegmentedControlProps['value']>().toEqualTypeOf<string | undefined>();
	expectTypeOf<NonNullable<SegmentedControlProps['onchange']>>().parameters.toEqualTypeOf<
		[number]
	>();
}

export function shouldTakeAttributesOfAButton() {
	const props: SegmentedControlButtonProps = {
		value: 'raw',
		count: '1.2K',
		leadingVisual: icon,
		onclick: clicked,
		title: 'Its text'
	};
	return SegmentedControl.Button(internal, props);
}

export function shouldNameAnIconButton() {
	const props: SegmentedControlIconButtonProps = {
		'aria-label': 'Raw',
		icon,
		description: 'As it is stored',
		tooltipDirection: 'n',
		onclick: clicked
	};
	return [
		SegmentedControl.IconButton(internal, props),
		// @ts-expect-error it needs a name
		SegmentedControl.IconButton(internal, { icon })
	];
}

export function shouldNameAnAction() {
	const props: SegmentedControlActionProps = { label: 'Add', icon, onclick: () => {} };
	// @ts-expect-error it needs a name
	const unnamed: SegmentedControlActionProps = { icon };
	return [SegmentedControl.Action(internal, props), unnamed];
}
