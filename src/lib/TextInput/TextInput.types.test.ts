import { describe, expectTypeOf, it } from 'vitest';
import type { ComponentProps, Snippet } from 'svelte';
import { TextInput } from './index.js';
import type { TextInputActionProps, TextInputProps } from './types.js';

describe('TextInput', () => {
	type Props = ComponentProps<typeof TextInput>;

	it("takes its own props, and an input's", () => {
		expectTypeOf<Props>().toEqualTypeOf<TextInputProps>();
		expectTypeOf<{ value: 'Milk'; characterLimit: 5; size: 'small' }>().toExtend<Props>();
		expectTypeOf<{ type: 'date'; autocomplete: 'bday'; pattern: string }>().toExtend<Props>();
		expectTypeOf<{ value: number | null; type: 'number' }>().toExtend<Props>();
		expectTypeOf<{ leadingVisual: '$'; trailingVisual: Snippet }>().toExtend<Props>();
		expectTypeOf<{ size: 20 }>().not.toExtend<Props>();
		expectTypeOf<{ value: boolean }>().not.toExtend<Props>();
		expectTypeOf<{ loaderPosition: 'middle' }>().not.toExtend<Props>();
		expectTypeOf<{ trailingAction: 'Clear' }>().not.toExtend<Props>();
	});

	it('leaves out what Primer has deprecated for another', () => {
		expectTypeOf<Props>().not.toHaveProperty('icon');
		expectTypeOf<Props>().not.toHaveProperty('as');
	});

	it("hands its handlers the input's events", () => {
		expectTypeOf<
			Parameters<NonNullable<Props['oninput']>>[0]['currentTarget']
		>().toExtend<HTMLInputElement>();
	});
});

describe('TextInput.Action', () => {
	it("takes its own props, and a button's", () => {
		expectTypeOf<ComponentProps<typeof TextInput.Action>>().toEqualTypeOf<TextInputActionProps>();
		expectTypeOf<{ icon: Snippet; 'aria-label': string }>().toExtend<TextInputActionProps>();
		expectTypeOf<{ tooltipDirection: 'up' }>().not.toExtend<TextInputActionProps>();
		expectTypeOf<
			Parameters<NonNullable<TextInputActionProps['onclick']>>[0]['currentTarget']
		>().toExtend<HTMLButtonElement>();
	});
});
