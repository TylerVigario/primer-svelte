// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): getHiddenDataAttributes in
// packages/react/src/PageHeader/PageHeader.tsx, in github.com/primer/react.
//
// It leaves out the prefix Primer gives it to copy Navigation's hidden attributes onto the root,
// which the port's stylesheet reads from Navigation itself.
//
// It departs from Primer in that what is hidden on regular viewports and not on wide ones has a
// `data-hidden-wide` of "false", by which the port's stylesheet draws it on wide ones. Primer's says
// nothing of it, and stays hidden.
import {
	areAllValuesTheSame,
	haveRegularAndWideSameValue
} from '../internal/utils/getBreakpointDeclarations.js';
import {
	isResponsiveValue,
	type ResponsiveValue
} from '../internal/utils/getResponsiveAttributes.js';

/**
 * The data attributes that hide a part of a PageHeader, in every viewport range or in some:
 * `data-hidden-all`, or `data-hidden-narrow`, `data-hidden-regular` and `data-hidden-wide`.
 */
export function getHiddenDataAttributes(
	isHidden: boolean | ResponsiveValue<boolean>
): Record<string, boolean | undefined> {
	const all = 'data-hidden-all';
	const narrow = 'data-hidden-narrow';
	const regular = 'data-hidden-regular';
	const wide = 'data-hidden-wide';

	if (isResponsiveValue(isHidden)) {
		const responsiveValue = isHidden;

		// Build media queries with the giving cssProperty and mapFn
		const narrowMediaQuery =
			'narrow' in responsiveValue ? { [narrow]: responsiveValue.narrow || undefined } : {};
		const regularMediaQuery =
			'regular' in responsiveValue ? { [regular]: responsiveValue.regular || undefined } : {};
		// `false` only where it undoes `regular`, which hides on wide viewports too.
		const onWide =
			responsiveValue.wide || (responsiveValue.regular ? responsiveValue.wide : undefined);
		const wideMediaQuery = 'wide' in responsiveValue ? { [wide]: onWide } : {};

		// check if all values are the same - this is not a recommended practice but we still should check for it
		if (areAllValuesTheSame(responsiveValue)) {
			// if all the values are the same, we can just use one of the value to determine the CSS property's value
			return { [all]: responsiveValue.narrow || undefined };
			// check if regular and wide have the same value, if so we can just return the narrow and regular media queries
		} else if (haveRegularAndWideSameValue(responsiveValue)) {
			return { ...narrowMediaQuery, ...regularMediaQuery };
		} else {
			return { ...narrowMediaQuery, ...regularMediaQuery, ...wideMediaQuery };
		}
	} else {
		// If the given value is not a responsive value
		return { [all]: isHidden || undefined };
	}
}

/** Hidden on regular and wide viewports, the default for the parts of the context area. */
export const hiddenOnRegularAndWide = { narrow: false, regular: true, wide: true };

/** Hidden on narrow viewports, the default for the leading and trailing actions. */
export const hiddenOnNarrow = { narrow: true, regular: false, wide: false };
