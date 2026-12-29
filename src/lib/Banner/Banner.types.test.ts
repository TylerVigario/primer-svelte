import type { ComponentProps, Snippet } from 'svelte';
import { describe, expectTypeOf, it } from 'vitest';
import { Banner } from './index.js';
import type {
	BannerDescriptionProps,
	BannerPrimaryActionProps,
	BannerProps,
	BannerSecondaryActionProps,
	BannerTitleProps
} from './types.js';

describe('Banner', () => {
	it("takes its own props, and a section's", () => {
		expectTypeOf<ComponentProps<typeof Banner>>().toEqualTypeOf<BannerProps>();
		expectTypeOf<{ title: 'Saved'; description: 'All of it'; id: 'a' }>().toExtend<BannerProps>();
		expectTypeOf<{ title: Snippet; description: Snippet }>().toExtend<BannerProps>();
		expectTypeOf<{ variant: 'upsell'; layout: 'compact'; flush: true }>().toExtend<BannerProps>();
		expectTypeOf<{ variant: 'danger' }>().not.toExtend<BannerProps>();
		expectTypeOf<{ primaryAction: 'Save' }>().not.toExtend<BannerProps>();
	});

	it('leaves out what Primer has deprecated for another', () => {
		expectTypeOf<BannerProps>().not.toHaveProperty('icon');
	});
});

describe('its parts', () => {
	it('take their own props', () => {
		expectTypeOf<ComponentProps<typeof Banner.Title>>().toEqualTypeOf<BannerTitleProps>();
		expectTypeOf<
			ComponentProps<typeof Banner.Description>
		>().toEqualTypeOf<BannerDescriptionProps>();
		expectTypeOf<{ as: 'h3'; id: 'a' }>().toExtend<BannerTitleProps>();
		expectTypeOf<{ as: 'h1' }>().not.toExtend<BannerTitleProps>();
	});

	it("take a button's props, or a link's, without its variant", () => {
		expectTypeOf<{ loading: boolean; type: 'submit' }>().toExtend<BannerPrimaryActionProps>();
		expectTypeOf<{ as: 'a'; href: '/' }>().toExtend<BannerPrimaryActionProps<'a'>>();
		expectTypeOf<{ as: 'a'; href: '/' }>().toExtend<BannerSecondaryActionProps<'a'>>();
		expectTypeOf<BannerPrimaryActionProps>().not.toHaveProperty('variant');
		expectTypeOf<BannerPrimaryActionProps['ref']>().toEqualTypeOf<
			HTMLButtonElement | null | undefined
		>();
	});
});
