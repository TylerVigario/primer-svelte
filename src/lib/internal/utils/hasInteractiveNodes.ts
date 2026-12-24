// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/internal/utils/hasInteractiveNodes.ts, in github.com/primer/react.

const nonValidSelectors = {
	disabled: '[disabled]',
	hidden: '[hidden]',
	inert: '[inert]',
	negativeTabIndex: '[tabindex="-1"]'
};

const interactiveElementsSelectors = [
	`a[href]`,
	`button`,
	'summary',
	'select',
	'input:not([type=hidden])',
	'textarea',
	'[tabindex="0"]',
	`audio[controls]`,
	`video[controls]`,
	`[contenteditable]`
];

const interactiveSelector = interactiveElementsSelectors
	.map((selector) => `${selector}:not(${Object.values(nonValidSelectors).join('):not(')})`)
	.join(', ');

/**
 * Finds interactive nodes within the passed node.
 * If the node itself is interactive, or children within are, it will return true.
 *
 * @param node - The HTML element to search for interactive nodes in.
 * @param ignoreNodes - Nodes to ignore when searching for interactive nodes. This is useful for
 * ignoring nodes that are conditionally interactive based on the return value of the function.
 */
export function hasInteractiveNodes(node: HTMLElement | null, ignoreNodes?: HTMLElement[]) {
	if (!node || isNonValidInteractiveNode(node)) return false;

	// We only need to confirm if at least one interactive node exists.
	// If one does exist, we can abort early.
	const nodesToIgnore = ignoreNodes ? [node, ...ignoreNodes] : [node];

	for (const candidate of node.querySelectorAll<HTMLElement>(interactiveSelector)) {
		if (!nodesToIgnore.includes(candidate) && !isNonValidInteractiveNode(candidate)) {
			return true;
		}
	}

	return false;
}

// Note: Only call getComputedStyle when CSS-based checks are insufficient
function isNonValidInteractiveNode(node: HTMLElement) {
	// Fast path: Check attribute-based states first (no style recalc needed)
	if (node.matches('[disabled], [hidden], [inert]')) return true;

	// This is necessary for display:none and visibility:hidden which aren't detectable via attributes
	const nodeStyle = getComputedStyle(node);
	return nodeStyle.display === 'none' || nodeStyle.visibility === 'hidden';
}
