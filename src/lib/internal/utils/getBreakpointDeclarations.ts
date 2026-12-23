// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/utils/getBreakpointDeclarations.ts, in github.com/primer/react.
import type { ResponsiveValue } from './getResponsiveAttributes.js';

/** Whether a responsive value gives all three viewport ranges, each the same value. */
export function areAllValuesTheSame(
	responsiveValue: ResponsiveValue<boolean | number | string>
): boolean {
	if ('narrow' in responsiveValue && 'regular' in responsiveValue && 'wide' in responsiveValue) {
		const values = Object.values(responsiveValue);
		return values.every((value) => value === values[0]);
	}
	return false;
}

/** Whether a responsive value gives the regular and wide ranges, the same value. */
export function haveRegularAndWideSameValue(
	responsiveValue: ResponsiveValue<boolean | number | string>
): boolean {
	if ('regular' in responsiveValue && 'wide' in responsiveValue) {
		return responsiveValue.regular === responsiveValue.wide;
	}
	return false;
}
