/**
 * The declarations of a style attribute that give a component its size, from its props of the same
 * names: a number is in pixels, and one that is left out or empty has none, as in React.
 */
export function getSizeDeclarations(sizes: Record<string, string | number | null | undefined>) {
	return Object.entries(sizes)
		.filter(([, value]) => value || value === 0)
		.map(([name, value]) => `${name}:${typeof value === 'number' ? `${value}px` : value}`);
}
