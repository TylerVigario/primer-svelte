# Contributing

A few things up front:

- This is a small project with one maintainer.
- It is [AGPL-3.0-or-later](LICENSE). By submitting a contribution you agree to
  license it under the same terms: no CLA, no copyright assignment.
- There is no chat. The conversation lives in issues and pull requests.

## What it takes

A component ported from Primer React follows Primer: its props, its behaviour,
its keyboard handling and its accessibility, written as Svelte 5 with runes. A
change that departs from Primer says why, in the pull request.

A ported file opens with a comment that names the package and version it was
ported from, the upstream files, what it leaves out and where it departs from
Primer. When Primer releases, that comment is where a port is compared with its
source.

## Reporting a bug

Open an [issue](https://github.com/TylerVigario/primer-svelte/issues/new/choose)
with the component, what you did, what you expected and what happened, and the
versions involved. A security problem goes through [SECURITY.md](SECURITY.md)
instead.

## Getting it running

```bash
git clone https://github.com/TylerVigario/primer-svelte.git
cd primer-svelte
npm ci
npm run dev           # the showcase, src/routes
npm run ci            # lint, types, unit tests and the package build
npm run test:browser  # component tests in Chromium and WebKit
```

The library is `src/lib`, and `src/lib/index.ts` is what the package exports.
`npm run build` builds the showcase, then `svelte-package` writes `dist` with its
type definitions and `publint` checks the package.

The Octicon components are written from `@primer/octicons` by
`scripts/octicons.ts`, which `npm ci` runs, into `src/lib/octicons/__generated__`,
which is not committed. After changing `@primer/octicons` by hand, run
`npm run octicons`.

`npm ci` sets up two git hooks. `commit-msg` checks each message against the
convention below. `pre-push` runs `npm run ci`: lint, types, unit tests and the
package build, the checks CI runs that need nothing else running. They run on
the working tree, so the hook refuses a push of any commit but the checked-out
one, and a push while there are uncommitted changes. The component
tests need Chromium and WebKit: `npx playwright install chromium webkit`, then
`npm run test:browser`. On Linux, Playwright builds WebKit for Debian and Ubuntu,
where `npx playwright install-deps webkit` adds the libraries it needs. On
another distribution, `npm run test:browser -- --browser=chromium` runs Chromium
alone. A failed component test leaves a screenshot in `.vitest/`. In CI it
leaves a Playwright trace there too, and the job keeps both as an artifact;
locally, `--browser.trace=retain-on-failure` adds the trace.

## Shaping a change

- **A pull request title is a Conventional Commit.** It is checked, and with
  squash merging it becomes the commit on `main`, the changelog line and the
  version step. `feat` and `fix` carry meaning; `!` marks a breaking change on
  any type. What git writes itself, such as `fixup!` or `Merge branch`, passes on a
  branch and not as a title.
- **A component comes with its tests.** A behaviour with no test can be broken
  later without anything noticing.
- **A test fails if it writes a console error or warning.** Svelte reports a
  misuse at runtime through `console.warn`, so `vitest-setup.ts` fails any
  test that calls `console.error` or `console.warn`, in both the browser and
  the server tests.
- **Component tests run at 1280 by 720,** inside Primer's regular viewport
  range. A test of narrow or wide behaviour sets its own size with
  `page.viewport()`.
- **Each component test starts with the mouse off the page.** The tests in a
  browser share one page, so `vitest-setup-browser.ts` moves a mouse left there
  by an earlier test. A test of a hover style moves the mouse itself.
- **The package is tested on the oldest Svelte it accepts.**
  `fixtures/oldest-svelte` is an app on the lowest version in the `svelte` peer
  range, which installs the packed package as an app installs it from npm. Its
  README says what it checks and how to run it. Raising the range raises what it
  is tested on.
- **Every workflow is recorded in `.github/workflows/actions.lock`**, which holds
  the commit each action resolves to. A workflow added or changed is locked in
  the same commit with GitHub's `gh actions-lock` extension. The repository
  refuses to start a workflow the lockfile does not record, and the
  `Lockfile verifies` check names what is missing.
- **A dependency's new version waits a week.** `.npmrc` sets
  `min-release-age=7`, so npm installs nothing published more recently, and
  Dependabot proposes nothing younger (a major waits two weeks). Security
  updates are not held. A version needed sooner is named in
  `--min-release-age-exclude` for that one install.
- **A known vulnerability stops every pull request**, whatever its severity and
  whoever brought it in. The `Dependencies audit` check names it. Update that package,
  or set the advisory aside in [`audit-ci.jsonc`](audit-ci.jsonc) with the reason it is
  not reached here and a date at most three months out.
- **The lockfiles move as a whole, once a week.** Dependabot reaches the packages
  `package.json` names. The Lockfile refresh workflow moves every other one too, in a
  pull request each Thursday, and leaves a version younger than the week where it is. To
  update a package by hand, name it: `npm update <package>`. A bare `npm update` takes
  anything younger than the week back to an older version, a security fix included.
- **No dependency runs an install script unless `package.json` allows it.**
  `.npmrc` sets `strict-allow-scripts`, and `allowScripts` names each package
  with one, `true` to run it and `false` to skip it. `npm approve-scripts` and
  `npm deny-scripts` write it.
- **Releases are not made by pull request.** The release workflow records the
  version and the changelog. The version comes from the commits since the last
  tag: `feat` raises the minor version and `fix` the patch, and before 1.0 a
  breaking change raises the minor as well.
- **The README and the guide change with the component.** The README lists every
  component the package exports, and [the guide](docs/guide.md) shows the ones
  that are written differently in Svelte than in React.
