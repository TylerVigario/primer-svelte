// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/utils/invariant.ts,
// in github.com/primer/react.
//
// It leaves out the %s arguments of the message, which no ported component uses.
//
// It departs from Primer only in that it knows it is in development from esm-env, as Svelte does,
// where Primer's build defines __DEV__.
import { DEV } from 'esm-env';

/** Throws the message unless the condition holds, in development only. */
export function invariant(condition: unknown, message: string) {
	if (DEV && !condition) {
		const error = new Error(message);
		error.name = 'Invariant Violation';
		throw error;
	}
}
