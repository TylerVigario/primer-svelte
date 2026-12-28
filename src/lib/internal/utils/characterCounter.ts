// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/utils/character-counter.ts, in github.com/primer/react.

/** How long the count waits to be said, in milliseconds, so that it isn't said for each key pressed. */
export const SCREEN_READER_DELAY = 500;

export type CharacterCountState = {
	/** How many characters are left before the limit, or how many there are over it. */
	count: number;
	/** Whether there are more characters than the limit. */
	isOverLimit: boolean;
	/** The count in words. */
	message: string;
};

export const characters = (count: number) => (count === 1 ? 'character' : 'characters');

/** How a text of this length stands to its limit. */
export function getCharacterCountState(
	currentLength: number,
	maxLength: number
): CharacterCountState {
	const isOverLimit = currentLength > maxLength;
	const count = Math.abs(maxLength - currentLength);
	return {
		count,
		isOverLimit,
		message: `${count} ${characters(count)} ${isOverLimit ? 'over' : 'remaining'}`
	};
}
