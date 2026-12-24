// What an AvatarStack and the Avatars inside it tell each other. Primer's AvatarStack reads and
// replaces its children's props instead, which a Svelte component can't.
import { createContext } from 'svelte';
import type { AvatarProps } from '../Avatar/types.js';

/** What an AvatarStack tells the Avatars inside it, and how they tell it their sizes. */
export interface AvatarStackContext {
	/** Whether every Avatar inside is square. */
	readonly square: boolean;
	/** Tells the stack an Avatar's size. Returns what takes it back. */
	addSize: (size: () => AvatarProps['size']) => () => void;
}

const [get, set, has] = createContext<AvatarStackContext>();

/** The AvatarStack a component is in, or none. */
export function getAvatarStackContext(): AvatarStackContext | undefined {
	return has() ? get() : undefined;
}

/** Tells the Avatars inside this component which AvatarStack they are in. */
export const setAvatarStackContext = set;
