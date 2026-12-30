import { describe, expectTypeOf, it } from 'vitest';
import type { ComponentProps } from 'svelte';
import { Textarea } from './index.js';
import type { TextareaProps } from './types.js';

describe('Textarea', () => {
	type Props = ComponentProps<typeof Textarea>;

	it("takes its own props, and a textarea's", () => {
		expectTypeOf<Props>().toEqualTypeOf<TextareaProps>();
		expectTypeOf<{ value: 'Milk'; characterLimit: 5; resize: 'none' }>().toExtend<Props>();
		expectTypeOf<{ rows: 3; cols: 60; maxlength: 90; dir: 'auto' }>().toExtend<Props>();
		expectTypeOf<{ value: null; defaultValue: 'Milk' }>().toExtend<Props>();
		expectTypeOf<{ resize: 'up' }>().not.toExtend<Props>();
		expectTypeOf<{ value: number }>().not.toExtend<Props>();
		expectTypeOf<{ minHeight: '5em' }>().not.toExtend<Props>();
		expectTypeOf<Props>().not.toHaveProperty('children');
	});

	it("hands its handlers the textarea's events", () => {
		expectTypeOf<
			Parameters<NonNullable<Props['oninput']>>[0]['currentTarget']
		>().toExtend<HTMLTextAreaElement>();
	});
});
