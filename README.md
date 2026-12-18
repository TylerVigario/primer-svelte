# primer-svelte

Svelte 5 components ported from [Primer](https://primer.style), GitHub's design
system. One port, shared by several SvelteKit apps, so each Primer release is read
and ported once, and a fix or a test serves every app that uses it.

There is no maintained Svelte port of Primer; this is one. It follows Primer
React's components, their behaviour and their accessibility, and takes its
styling from [`@primer/primitives`](https://github.com/primer/primitives).

**Status:** in development. Nothing is published yet.

## Installing

Once published, from npm:

```bash
npm install @tylervigario/primer-svelte
```

It needs Svelte 5 and Node 24 or later.

## Octicons

GitHub's icons, one component each, named and drawn as
[`@primer/octicons-react`](https://primer.style/octicons/) does it:

```svelte
<script>
	import { AlertIcon } from '@tylervigario/primer-svelte/octicons';
</script>

<AlertIcon size={24} aria-label="Warning" />
```

An icon is hidden from screen readers unless it is given `aria-label` or
`aria-labelledby`. `size` takes a number of pixels, or `small` (16), `medium`
(32) or `large` (64), and each size is drawn from Octicons' nearest drawing.
`bind:ref` gives the `<svg>`.

An icon sets no `style` attribute: `verticalAlign` is applied by the
component's stylesheet. So icons keep their alignment under a Content Security
Policy that refuses inline styles.

## Releases

A release is a version on npm, published by the Release workflow from a tarball
it builds and packs once. The same tarball and its attestation are the assets of
the GitHub release `v<version>`, and the tag names the commit that records that
version in `package.json` and its entry in `CHANGELOG.md`. The version comes from
the commits since the last tag: `feat` bumps the minor version, `fix` the patch,
and before 1.0 a breaking change bumps the minor as well. Tags are create-once,
so the commit a version names today is the one it names for ever.

## Licence

[AGPL-3.0-or-later](LICENSE). If you change it and serve it over a network, the
licence asks you to share your changed source with the people you serve.

The parts ported from Primer React are derived from GitHub's MIT-licensed work,
and keep its notice: [`LICENSE-PRIMER`](LICENSE-PRIMER), which ships in the
package beside this licence. The icons are drawn from GitHub's MIT-licensed
[Octicons](https://github.com/primer/octicons), and keep its notice:
[`LICENSE-OCTICONS`](LICENSE-OCTICONS).

## Developing

```bash
npm ci
npm run dev           # the showcase, src/routes
npm run ci            # lint, types, unit tests and the package build
npm run test:browser  # component tests in Chromium (npx playwright install chromium first)
```

The library is `src/lib`; `src/lib/index.ts` is what the package exports.
`npm run build` builds the showcase, then `svelte-package` writes `dist` with its
type definitions and `publint` checks the package. [CONTRIBUTING.md](CONTRIBUTING.md)
says how a change is shaped.

The Octicon components are written from `@primer/octicons` by
`scripts/octicons.ts`, which `npm ci` runs, into `src/lib/octicons/__generated__`,
which is not committed. After changing `@primer/octicons` by hand, run
`npm run octicons`.
