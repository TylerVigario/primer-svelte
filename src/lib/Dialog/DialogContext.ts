// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/Dialog/DialogContext.ts, in github.com/primer/react.
//
// Primer's says only that there is a Dialog. This one has what its parts need of it too.
import { createContext } from 'svelte';
import type { DialogCloseGesture } from './types.js';

export interface DialogContext {
	/** The id for the title, unless it has its own. */
	readonly titleId: string;
	/** The id for the subtitle, unless it has its own. */
	readonly subtitleId: string;
	/** Tells the Dialog the id of the title that is drawn. */
	setTitle: (id: string | undefined) => void;
	/** Tells the Dialog the id of the subtitle that is drawn, or that there is none any more. */
	setSubtitle: (id: string | undefined) => void;
	/** Tells the app that the user closes the Dialog. */
	close: (gesture: DialogCloseGesture) => void;
}

const [get, set, has] = createContext<DialogContext>();

export const setDialogContext = set;

/** The Dialog around a component, or nothing. */
export const getDialogContext = (): DialogContext | undefined => (has() ? get() : undefined);
