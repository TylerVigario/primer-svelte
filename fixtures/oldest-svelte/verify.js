// Checks the app `npm run build` built: that the Svelte it was built on is the lowest the package
// accepts, and that it renders on the server.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const manifest = (name) =>
	JSON.parse(readFileSync(new URL(`node_modules/${name}/package.json`, import.meta.url), 'utf8'));

const range = manifest('@tylervigario/primer-svelte').peerDependencies.svelte;
const lowest = /^\^(\d+\.\d+\.\d+)$/.exec(range)?.[1];
assert.ok(lowest, `The package's svelte range is ${range}, and this reads only ^x.y.z.`);
const installed = manifest('svelte').version;
assert.equal(
	installed,
	lowest,
	`Svelte ${installed} is installed, not the package's lowest, ${lowest}.`
);

const { render } = await import('./build/server/render.js');
const { body } = render();
const tag = (name, attribute) => new RegExp(`<${name}\\b[^>]*\\b${attribute}[^>]*>`);
assert.match(body, tag('div', 'class="BaseStyles"'), 'BaseStyles rendered no element.');
assert.match(body, tag('svg', 'aria-label="Warning"'), 'AlertIcon rendered no labelled <svg>.');
assert.match(body, tag('span', 'class="VisuallyHidden\\b'), 'VisuallyHidden rendered no <span>.');
assert.ok(body.includes('Read by screen readers'), 'VisuallyHidden rendered without its text.');

console.log(`The app builds and renders on Svelte ${installed}, the lowest the package accepts.`);
