import { describe, expectTypeOf, it } from 'vitest';
import type { ComponentProps } from 'svelte';
import { LabelGroup } from './index.js';
import type { LabelGroupProps } from './types.js';

describe('LabelGroup', () => {
	type Props = ComponentProps<typeof LabelGroup>;

	it('takes its own props only', () => {
		expectTypeOf<Props>().toEqualTypeOf<LabelGroupProps>();
		expectTypeOf<{ visibleChildCount: 'auto' }>().toExtend<Props>();
		expectTypeOf<{ visibleChildCount: 3; overflowStyle: 'inline'; as: 'div' }>().toExtend<Props>();
		expectTypeOf<{ visibleChildCount: '3' }>().not.toExtend<Props>();
		expectTypeOf<{ overflowStyle: 'dialog' }>().not.toExtend<Props>();
		expectTypeOf<{ as: 'nothing' }>().not.toExtend<Props>();
	});

	it('has an item that takes a label', () => {
		expectTypeOf<keyof ComponentProps<typeof LabelGroup.Item>>().toEqualTypeOf<'children'>();
	});
});
