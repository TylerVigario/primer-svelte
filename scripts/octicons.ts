// Writes one Svelte component per Octicon into src/lib/octicons/__generated__, from the drawings
// in @primer/octicons, as @primer/octicons-react's script/build.ts does for React. npm runs it on
// install (`prepare`), so the components follow whichever @primer/octicons is installed, and the
// folder is not committed.
//
// Ported from @primer/octicons-react 19.43.1 (MIT, see LICENSE-OCTICONS):
// lib/octicons_react/script/build.ts, in github.com/primer/octicons.
//
// It leaves out:
// - the CommonJS and UMD builds; Svelte components are imported as ES modules.
// - an import path for each icon (@primer/octicons-react/AlertIcon). Icons come from the
//   package's octicons entry, and a bundler drops the ones a page doesn't import.
// - each icon's displayName, which only React's developer tools read.
// - the OcticonProps type, which no icon in @primer/octicons-react takes.
//
// It departs from Primer in writing Svelte components that pass their drawings to Octicon.svelte,
// where build.ts writes React components that call renderOcticon.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface SvgNode {
	name: string;
	type: string;
	attributes: Record<string, string>;
	children: SvgNode[];
}

interface OcticonData {
	heights: Record<string, { width: number; ast: SvgNode }>;
	aliasOf?: string;
	deprecated?: boolean;
}

const HEADER =
	'THIS FILE IS GENERATED from @primer/octicons (MIT, see LICENSE-OCTICONS) by scripts/octicons.ts. DO NOT EDIT IT.';

// The drawings' trees name attributes as React does. These are the ones Octicons draws with,
// under their SVG names. Anything else stops the script, so a new kind of drawing is noticed
// and added here rather than drawn wrongly.
const ATTRIBUTES: Record<string, string> = {
	d: 'd',
	fill: 'fill',
	fillRule: 'fill-rule',
	clipRule: 'clip-rule'
};

/** An Octicon's component name, as @primer/octicons-react names it: `alert` is `AlertIcon`. */
function componentName(key: string): string {
	return `${key.replace(/(^|-)([a-z])/g, (_match, _separator, character: string) => character.toUpperCase())}Icon`;
}

function paths(svg: SvgNode, key: string): Record<string, string>[] {
	if (svg.children.length === 0) throw new Error(`${key}: no drawing`);
	return svg.children.map((node) => {
		if (node.type !== 'element' || node.name !== 'path' || node.children.length > 0)
			throw new Error(`${key}: a <${node.name}> this script doesn't draw`);
		return Object.fromEntries(
			Object.entries(node.attributes).map(([name, value]) => {
				const attribute = ATTRIBUTES[name];
				if (!attribute) throw new Error(`${key}: an attribute this script doesn't know, ${name}`);
				return [attribute, value];
			})
		);
	});
}

function component(key: string, octicon: OcticonData): string {
	const drawings = Object.fromEntries(
		Object.entries(octicon.heights).map(([height, { width, ast }]) => [
			height,
			{ width, paths: paths(ast, key) }
		])
	);
	const deprecation =
		octicon.deprecated && octicon.aliasOf
			? `<!-- @component @deprecated Use ${componentName(octicon.aliasOf)} instead. -->\n`
			: '';
	return `<!-- ${HEADER} -->
${deprecation}<script module lang="ts">
	import Octicon from '../Octicon.svelte';
	import type { Drawings, IconProps } from '../types.js';

	const drawings: Drawings = ${JSON.stringify(drawings)};
</script>

<script lang="ts">
	let { ref = $bindable(null), ...props }: IconProps = $props();
</script>

<Octicon bind:ref {...props} name="${key}" {drawings} />
`;
}

const data = JSON.parse(
	await fs.readFile(fileURLToPath(import.meta.resolve('@primer/octicons/build/data.json')), 'utf8')
) as Record<string, OcticonData>;

const directory = path.resolve(import.meta.dirname, '../src/lib/octicons/__generated__');
const keys = Object.keys(data).sort((a, b) => a.localeCompare(b));

await fs.rm(directory, { recursive: true, force: true });
await fs.mkdir(directory, { recursive: true });
await Promise.all(
	keys.map((key) =>
		fs.writeFile(path.join(directory, `${componentName(key)}.svelte`), component(key, data[key]))
	)
);
await fs.writeFile(
	path.join(directory, 'index.ts'),
	`// ${HEADER}\n${keys
		.map(
			(key) => `export { default as ${componentName(key)} } from './${componentName(key)}.svelte';`
		)
		.join('\n')}\n`
);
console.log(`Wrote ${keys.length} Octicons to ${path.relative(process.cwd(), directory)}`);
