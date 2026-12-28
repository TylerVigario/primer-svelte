import BannerImpl from './Banner.svelte';
import BannerDescription from './BannerDescription.svelte';
import BannerPrimaryAction from './BannerPrimaryAction.svelte';
import BannerSecondaryAction from './BannerSecondaryAction.svelte';
import BannerTitle from './BannerTitle.svelte';

/** Primer's Banner, with its parts as `Banner.Title` and so on, as Primer exports it. */
export const Banner: typeof BannerImpl & {
	Title: typeof BannerTitle;
	Description: typeof BannerDescription;
	PrimaryAction: typeof BannerPrimaryAction;
	SecondaryAction: typeof BannerSecondaryAction;
} = Object.assign(BannerImpl, {
	Title: BannerTitle,
	Description: BannerDescription,
	PrimaryAction: BannerPrimaryAction,
	SecondaryAction: BannerSecondaryAction
});
