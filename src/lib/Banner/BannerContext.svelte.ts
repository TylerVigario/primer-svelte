// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): BannerContext in
// packages/react/src/Banner/Banner.tsx, in github.com/primer/react.
//
// It departs from Primer in that it also tells a Banner.Title that it is hidden, and takes the title's
// own id, and in that each of the two groups that a Banner draws its actions in has a context, by which
// an action knows which of its two buttons is shown.
import { createContext } from 'svelte';

export type BannerContext = {
	readonly titleId: string;
	readonly hideTitle: boolean;
	setOwnTitleId(id: string | undefined): void;
};

const [getBanner, setBanner, isInBanner] = createContext<BannerContext>();

export const setBannerContext = setBanner;

/** The Banner a part is in, if it is in one. */
export const getBannerContext = () => (isInBanner() ? getBanner() : undefined);

export type BannerActionPart = 'PrimaryAction' | 'SecondaryAction';

export type BannerActionGroup = 'trailing' | 'leading';

/** What the two groups of a Banner's actions share. */
export class BannerActions {
	/** The group that is shown, or was last. The server can't tell. */
	shown = $state<BannerActionGroup>('trailing');
	/** The action that has the focus, or had it as its group went out of sight. */
	focused?: BannerActionPart;
	/** The button that each action's ref is. */
	readonly refs: Partial<Record<BannerActionPart, HTMLElement>> = {};
}

export type BannerActionGroupContext = {
	readonly name: BannerActionGroup;
	readonly actions: BannerActions;
};

const [getGroup, setGroup, isInGroup] = createContext<BannerActionGroupContext>();

export const setBannerActionGroupContext = setGroup;

/** The group an action is in, if it is in one. */
export const getBannerActionGroupContext = () => (isInGroup() ? getGroup() : undefined);
