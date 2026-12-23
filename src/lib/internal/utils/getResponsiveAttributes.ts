// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/internal/utils/getResponsiveAttributes.ts, and the ResponsiveValue type and
// isResponsiveValue from packages/react/src/hooks/useResponsiveValue.ts, in github.com/primer/react.
//
// It departs from Primer only in its return type, which says a boolean comes back as a boolean, as
// it does in Primer too; Primer's type says it comes back as ''.

/** A value for each viewport range: narrow below 768px, regular from 768px, wide from 1400px. */
export type ResponsiveValue<TRegular, TNarrow = TRegular, TWide = TRegular> = {
	/** Applies when the viewport is narrow */
	narrow?: TNarrow;
	/** Applies when the viewport is regular */
	regular?: TRegular;
	/** Applies when the viewport is wide */
	wide?: TWide;
};

/** Whether a value is a responsive value: an object with a narrow, regular or wide key. */
export function isResponsiveValue(value: unknown): value is ResponsiveValue<unknown> {
	return (
		typeof value === 'object' &&
		Object.keys(value as object).some((key) => ['narrow', 'regular', 'wide'].includes(key))
	);
}

/**
 * The data attributes that carry a prop's value, or its value for each viewport range, to the CSS:
 * `data-gap` for a single value, `data-gap-narrow` and so on for responsive values. Nothing when
 * the value is undefined or null.
 */
export function getResponsiveAttributes<T>(
	property: string,
	values?: T | ResponsiveValue<T>
): Record<string, T> | undefined {
	if (values === undefined || values === null) {
		return;
	}

	if (typeof values == 'object') {
		return Object.fromEntries(
			Object.entries(values).map(([key, value]) => [`data-${property}-${key}`, value as T])
		);
	}

	return { [`data-${property}`]: values };
}
