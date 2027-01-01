// Ported from @github/relative-time-element 5.5.0 (MIT, see LICENSE-RELATIVE-TIME):
// src/relative-time-element.ts, in github.com/github/relative-time-element.

/** Tells that the words of a RelativeTime, or its title, have changed. */
export class RelativeTimeUpdatedEvent extends Event {
	readonly oldText: string;
	readonly newText: string;
	readonly oldTitle: string;
	readonly newTitle: string;

	constructor(oldText: string, newText: string, oldTitle: string, newTitle: string) {
		super('relative-time-updated', { bubbles: true, composed: true });
		this.oldText = oldText;
		this.newText = newText;
		this.oldTitle = oldTitle;
		this.newTitle = newTitle;
	}
}
