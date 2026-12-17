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

## Licence

[AGPL-3.0-or-later](LICENSE). If you change it and serve it over a network, the
licence asks you to share your changed source with the people you serve.

The parts ported from Primer React are derived from GitHub's MIT-licensed work,
and keep its notice: [`LICENSE-PRIMER`](LICENSE-PRIMER), which ships in the
package beside this licence.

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
