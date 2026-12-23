// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/utils/warning.ts,
// in github.com/primer/react.
//
// It leaves out warn, and the %s arguments of warning's message, which no ported component uses.
//
// It departs from Primer only in that it knows it is in development from esm-env, as Svelte
// does, where Primer's build asks process.env.NODE_ENV.
import { DEV } from 'esm-env';

/** Warns with the message when the condition holds, in development only. */
export function warning(condition: unknown, message: string) {
	if (DEV && condition) {
		console.warn('Warning:', message);
	}
}
