// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): what Header, Pane and Footer in
// packages/react/src/PageLayout/PageLayout.tsx each do, in github.com/primer/react.
import type { ResponsiveValue } from '../internal/utils/getResponsiveAttributes.js';

/**
 * The value of a prop, with that of its deprecated prop for narrow viewports, which counts only
 * where the first isn't responsive itself.
 */
export function withNarrow<Value extends string, Narrow extends string>(
	value: Value | ResponsiveValue<Value, Value | Narrow>,
	whenNarrow: 'inherit' | Narrow
): Value | ResponsiveValue<Value, Value | Narrow> {
	return typeof value === 'string' && whenNarrow !== 'inherit'
		? { regular: value, narrow: whenNarrow }
		: value;
}
