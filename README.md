# primer-svelte

[![CI](https://github.com/TylerVigario/primer-svelte/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/TylerVigario/primer-svelte/actions/workflows/ci.yml?query=branch%3Amain)
[![npm version](https://img.shields.io/npm/v/%40tylervigario%2Fprimer-svelte)](https://www.npmjs.com/package/@tylervigario/primer-svelte)
[![npm downloads](https://img.shields.io/npm/dm/%40tylervigario%2Fprimer-svelte)](https://www.npmjs.com/package/@tylervigario/primer-svelte)
[![npm provenance](https://img.shields.io/badge/npm-provenance-blue)](#verifying-a-release)
[![Licence](https://img.shields.io/github/license/TylerVigario/primer-svelte)](LICENSE)

Svelte 5 components ported from [Primer](https://primer.style), GitHub's design system.

- **Primer React's components.** Their names, props, keyboard handling and accessibility come
  from Primer React 38.50.0. Where a component departs from Primer's, its source file
  says how and why.
- **Primer's look.** Colours, sizes and type come from
  [`@primer/primitives`](https://github.com/primer/primitives), with its light, dark,
  high-contrast and colour-blind themes.
- **Written for Svelte.** Values are bound with `bind:`, parts and icons are snippets, and the
  components render on the server.
- **Typed.** Every component's props are checked by TypeScript.
- **Tested in Chromium and WebKit**, Safari's engine. Firefox is not tested yet.

It is an independent port. GitHub neither makes nor endorses it.

## Quick start

```bash
npm install @tylervigario/primer-svelte
```

Import the themes you use, and put `BaseStyles` at the root of the app:

```svelte
<!-- src/routes/+layout.svelte -->
<script>
	import '@primer/primitives/dist/css/functional/themes/light.css';
	import '@primer/primitives/dist/css/functional/themes/dark.css';
	import '@primer/primitives/dist/css/primitives.css';
	import { BaseStyles } from '@tylervigario/primer-svelte';

	let { children } = $props();
</script>

<BaseStyles>{@render children()}</BaseStyles>
```

Name the colour mode and its themes on the `<html>` element:

```html
<!-- src/app.html -->
<html lang="en" data-color-mode="auto" data-light-theme="light" data-dark-theme="dark"></html>
```

Then use a component:

```svelte
<!-- src/routes/+page.svelte -->
<script>
	import { Button } from '@tylervigario/primer-svelte';
	import { DownloadIcon } from '@tylervigario/primer-svelte/octicons';
</script>

<Button variant="primary" onclick={() => console.log('Downloading')}>
	{#snippet leadingVisual()}<DownloadIcon />{/snippet}
	Download
</Button>
```

**Requirements:** Svelte 5.57.0 or later, and Node 24 or later.

On GitHub, this page describes `main`, which can have components that are not on npm yet. The
[changelog](CHANGELOG.md) lists what is in each release.

## Components

| For                  | Components                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Pages                | `BaseStyles`, `PageHeader`, `PageLayout`, `SplitPageLayout`, `Stack`                                                                 |
| Navigation           | `Breadcrumbs`, `Link`, `NavList`, `Pagination`, `SegmentedControl`, `SubNav`, `TreeView`, `UnderlineNav`                             |
| Actions              | `ActionBar`, `ActionList`, `ActionMenu`, `Button`, `ButtonGroup`, `IconButton`, `LinkButton`                                         |
| Forms                | `Autocomplete`, `Checkbox`, `CheckboxGroup`, `FormControl`, `Radio`, `RadioGroup`, `Select`, `Textarea`, `TextInput`, `ToggleSwitch` |
| Text and labels      | `BranchName`, `CounterLabel`, `Heading`, `Label`, `LabelGroup`, `StateLabel`, `Text`, `Token`, `Truncate`                            |
| Images               | `Avatar`, `AvatarStack`, and [GitHub's icons](docs/guide.md#octicons) from `@tylervigario/primer-svelte/octicons`                    |
| Events               | `RelativeTime`, `Timeline`                                                                                                           |
| Messages             | `Banner`                                                                                                                             |
| Loading              | `ProgressBar`, `SkeletonBox`, `Spinner`                                                                                              |
| Overlays and details | `AnchoredOverlay`, `ConfirmationDialog`, `Details`, `Dialog`, `Overlay`, `Popover`, `Portal`, `Tooltip`                              |
| Screen readers       | `AriaAlert`, `AriaStatus`, `VisuallyHidden`                                                                                          |
| Experimental         | `Announce`, `KeybindingHint`, `SkeletonAvatar`, `SkeletonText`, from `@tylervigario/primer-svelte/experimental`                      |

Not ported yet: `SelectPanel`.

## Documentation

- [The guide](docs/guide.md) shows the components in Svelte, and where that differs from React.
- [Primer's documentation](https://primer.style/product/components/) says what each component is for,
  and lists its props.

## Versions

Versions follow [Semantic Versioning](https://semver.org). Until 1.0, a breaking change raises the
minor version. Each release is in the [changelog](CHANGELOG.md), and a published tag is never moved
or deleted.

## Verifying a release

Every version is published to npm by this repository's
[Release workflow](.github/workflows/release.yml), with provenance. In a project that uses it,
`npm audit signatures` checks the signatures and provenance of everything installed. A pass prints how
many packages have verified registry signatures, and how many have verified attestations.

The [GitHub release](https://github.com/TylerVigario/primer-svelte/releases) carries the same tarball.
To check a copy you downloaded from there:

```bash
gh attestation verify tylervigario-primer-svelte-<version>.tgz \
  --repo TylerVigario/primer-svelte \
  --signer-workflow TylerVigario/primer-svelte/.github/workflows/release.yml \
  --source-ref refs/heads/main

gh release verify v<version> --repo TylerVigario/primer-svelte
```

The first checks that the tarball was built by that workflow on `main`. In a terminal, a pass prints
`✓ Verification succeeded!`. In a script it prints nothing and exits 0. The second checks the release
itself, its tag, its commit and its files, and a pass prints `✓ Release v<version> verified!`.

You can also build it again. From the version's tag, with the Node in [`.nvmrc`](.nvmrc) as
[nodejs.org](https://nodejs.org) ships it, this writes the same file, byte for byte:

```bash
npm ci && npm run prepack && npm pack --ignore-scripts
```

A Linux distribution's own Node can compress the same files differently.

## Contributing

Bug reports and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers how a component is
ported and how to run the tests. Report a security problem through [SECURITY.md](SECURITY.md) instead of
an issue.

## Licence

Copyright © 2026 Tyler Vigario.

Free software under the [GNU Affero General Public License](LICENSE), version 3 or (at your option) any
later version. If you change it and serve it over a network, the licence asks you to share your changed
source with the people you serve.

The parts ported from Primer React are derived from GitHub's MIT-licensed work, as is how `RelativeTime` says a
time, from [relative-time-element](https://github.com/github/relative-time-element). The icons are GitHub's
MIT-licensed [Octicons](https://github.com/primer/octicons). Their notices ship in the package:
[`LICENSE-PRIMER`](LICENSE-PRIMER), [`LICENSE-RELATIVE-TIME`](LICENSE-RELATIVE-TIME) and
[`LICENSE-OCTICONS`](LICENSE-OCTICONS).
