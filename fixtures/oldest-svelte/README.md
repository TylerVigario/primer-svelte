# oldest-svelte

An app on the oldest Svelte the package accepts, the lowest version in its
`svelte` peer range, built with today's Vite and `@sveltejs/vite-plugin-svelte`.
CI's _Oldest Svelte works_ job installs the package into it from the tarball
`npm pack` writes, as an app installs it from npm, then:

- type-checks the app, and the package's type definitions with it, against that
  Svelte's types;
- builds it for the browser and for the server, which compiles every component
  the package exports;
- renders it on the server, and checks what it rendered.

The lockfile pins the tooling and leaves Svelte to the job, which reads the
range from the package and installs its lowest version for the run. Raising the
range raises what this app is tested on, and the lockfile never holds an old
Svelte with advisories against it.

It is a Vite app rather than a SvelteKit one because SvelteKit's current major
needs a newer Svelte than the package's lowest.

Dependabot and the weekly lockfile refresh keep the tooling current. A major of
the plugin that no longer accepts the range's lowest Svelte fails here; that is
the time to decide whether the range rises.

To run it as CI does, from the repository's root:

```bash
npm run prepack && npm pack --ignore-scripts --pack-destination fixtures/oldest-svelte
cd fixtures/oldest-svelte
npm ci
npm install --no-save --ignore-scripts ./tylervigario-primer-svelte-*.tgz "svelte@$(node -p "require('../../package.json').peerDependencies.svelte.slice(1)")"
npm run check && npm run build && npm run verify
```
