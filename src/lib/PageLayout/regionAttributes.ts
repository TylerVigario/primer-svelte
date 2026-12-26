// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): what Pane and Sidebar in
// packages/react/src/PageLayout/PageLayout.tsx each do, in github.com/primer/react.
import { warning } from '../internal/utils/warning.js';

/**
 * The attributes of a pane or sidebar whose content overflows: a region that the keyboard can reach,
 * to scroll it, with the label it needs. It has none while its content fits.
 */
export function regionAttributes(
	part: 'Pane' | 'Sidebar',
	hasOverflow: boolean,
	label: string | undefined,
	labelledBy: string | undefined
) {
	if (!hasOverflow) return {};
	warning(
		label === undefined && labelledBy === undefined,
		`The <PageLayout.${part}> has overflow and \`aria-label\` or \`aria-labelledby\` has not been set. ` +
			`Please provide \`aria-label\` or \`aria-labelledby\` to <PageLayout.${part}> in order to label this ` +
			'region.'
	);
	return {
		tabindex: 0,
		role: 'region',
		...(labelledBy ? { 'aria-labelledby': labelledBy } : label ? { 'aria-label': label } : {})
	};
}
