// Each test starts with the mouse off the page. Tests share one, so a mouse left where an earlier
// test clicked would hover whatever the next one draws there.
import { beforeEach } from 'vitest';
import { commands } from 'vitest/browser';

declare module 'vitest/browser' {
	interface BrowserCommands {
		/** Moves the mouse off the page. A command of vite.config.ts's. */
		moveMouseOff: () => Promise<void>;
	}
}

beforeEach(() => commands.moveMouseOff());
