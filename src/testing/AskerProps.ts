import type { ConfirmOptions } from '../lib/ConfirmationDialog/types.js';

/** The props of a component that asks with useConfirm, in the tests of ConfirmationDialog. */
export type AskerProps = {
	options?: Partial<ConfirmOptions>;
	fromMenu?: boolean;
	/** Whether the message is a snippet, with a count that a button in it raises, and a context's note. */
	counts?: boolean;
	log?: (said: string) => void;
	/** Handed the function that asks. */
	told?: (ask: () => Promise<void>) => void;
};
