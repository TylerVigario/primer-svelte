# Security

## Reporting

**Do not open a public issue.**

Use [private vulnerability reporting](https://github.com/TylerVigario/primer-svelte/security/advisories/new)
on this repository. It goes to the maintainer and nobody else.

Expect an acknowledgement within a few days. This is a one-maintainer project
run alongside other work, so a fix may take longer than an acknowledgement; you
will be told which is happening.

## Which releases receive a fix

The latest release only. A fix ships as the next version on npm, a patch where
the fix allows, which a consumer's caret range picks up on its next install. A
published version is never replaced, and its tag does not move.

## Where a fix is announced

In a security advisory on this repository, published with the release that
carries the fix. The fix is also in that release's changelog.

## What is in scope

These components run in every page of every app that uses them. So, in
particular:

- a component that renders text it is given as HTML, or lets a prop reach the
  page as markup or script
- a component that reaches further than its props and its own element: the
  network, storage, or the page outside it
- the packaging (`exports`, the `svelte` condition, the peer range) resolving to
  something other than this package
- the workflows here, which run holding this repository's token, and for the
  release and the weekly lockfile update the key of a GitHub App that can write
  to it

## What is not

- Svelte, SvelteKit and Primer themselves. Report those upstream.
- A component that looks or behaves unlike Primer. That is a bug: open an issue.
- Advisories in devDependencies with no path to a consumer. They are installed
  to build and test this repository, never by a consumer. Report them, but they
  are triaged as maintenance.
