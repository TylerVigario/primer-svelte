# Rulesets

Four payloads protect this repository: `main.json` and `main-history.json` its
default branch, `tags.json` every tag, and `version-tags.json` the tags that name
a version. They are committed because a ruleset is applied state that lives
only on GitHub: it vanishes silently on a recreate, rename or fork, and nothing
in a clone shows it is gone.

The file is the source of truth. Apply it; do not configure by hand:

```bash
# create
gh api repos/TylerVigario/primer-svelte/rulesets --method POST --input .github/rulesets/main.json

# update an existing one, in place
gh api repos/TylerVigario/primer-svelte/rulesets/<id> --method PUT --input .github/rulesets/main.json
```

Read back what is enforced from the rules endpoint, not the legacy
branch-protection API, which reports protection off where a ruleset is active:

```bash
gh api repos/TylerVigario/primer-svelte/rules/branches/main
```

A file carries only the fields the create and update endpoints accept, and every
parameter of every rule, those at their defaults included.

## `main.json`, `main-protection`

**`pull_request`, 0 approvals.** A sole maintainer cannot approve their own pull
request, so requiring one would lock the branch. The pull request is the record.

**`allowed_merge_methods: squash`.** No merge commits and no rebase: a rebase
replays the branch's commits onto `main` as they are, so the check of the pull
request title never sees them.

**`required_status_checks`**, one context per assertion:

| context               | from                    | asserts                                                                          |
| --------------------- | ----------------------- | -------------------------------------------------------------------------------- |
| `Validate PR title`   | `commit-convention.yml` | the title parses as a Conventional Commit                                        |
| `Lint`                | `ci.yml`                | prettier and eslint pass                                                         |
| `Types check`         | `ci.yml`                | svelte-check finds no errors                                                     |
| `Unit tests`          | `ci.yml`                | vitest's server project passes                                                   |
| `Component tests`     | `ci.yml`                | every part of vitest's client project passes, in Chromium and WebKit             |
| `Package builds`      | `ci.yml`                | the showcase builds, svelte-package writes `dist`, and publint passes            |
| `Oldest Svelte works` | `ci.yml`                | on the range's lowest Svelte, the packed package type-checks, builds and renders |
| `Dependencies audit`  | `ci.yml`                | no known vulnerability in the lockfile that `audit-ci.jsonc` does not set aside  |
| `Lockfile verifies`   | `ci.yml`                | every workflow is in `actions.lock`, and each locked commit verifies             |

These are job names, from each job's `name:`. A context that never reports does
not error; the branch just waits. Renaming a job turns its gate off without a
word, and a new job not listed here leaves protection reading as complete while
covering less. To change one: relax the rule, merge the change, tighten it
again, and read the rules endpoint back.

Each is pinned to the GitHub Actions app, `integration_id` 15368, the app that
posts every job's check. Without the pin, a check of the same name posted by
anything else that can write checks, such as another installed App or a token,
would count as the job passing when the job never ran.

`Lint main` is not required. It runs on push and cannot report on a pull
request, so requiring it would leave every pull request waiting.

**`strict_required_status_checks_policy: true`.** A pull request is up to date
with `main` before it merges, so the commit that lands is the one the checks
passed.

**`code_scanning`.** Refuses a pull request that brings a CodeQL error, or a
security finding of medium or higher. It reads the analysis, not a job, which is
why the CodeQL jobs are not contexts above.

**`bypass_actors`: one App.** Never a role, which every automation acting for the
owner would inherit. The App is the release's, `primer-svelte-release` (App ID
6270611), installed on this repository alone, because a release records its
version and changelog on `main` and nothing else may write it. Its reach is its
own permissions: contents read and write, and no workflows scope, so the actor
that can write the branch cannot change what runs on it. It is listed here and
on `version-tag-protection`, and nowhere else. A bypass naming an actor GitHub
cannot resolve fails the whole payload, so an App is listed only once it is
installed.

A second App, `primer-svelte-lockfile`, opens the weekly pull request that moves the
lockfiles (`../workflows/lockfile.yml`), and is on neither list. What it opens passes the
same checks as anyone's, and a person merges it. Its key is a secret of the `lockfile`
environment, which admits `main` alone.

## `main-history.json`, `main-history-protection`

What no change may do to `main`, in a ruleset of its own because a bypass
reaches every rule in the ruleset that lists it. No bypass actor, ever.

**`deletion`, `non_fast_forward`.** The branch cannot be removed or rewritten.

**`required_linear_history`.** Merge methods are settings, and one API call
brings merge commits back without touching a ruleset. This holds the shape
against that.

## `tags.json`, `tag-protection`

A tag names the commit a version was published from. A tag that moved would
point a reader at code that version never contained, and whoever already holds
the version would never be told.

**`deletion`, `non_fast_forward`, `update`.** `update` is the one that matters:
moving a tag to a later commit is a fast-forward, which the other two allow.
With all three, a tag name is accepted once and refused after that, tags made
before the ruleset included.

**No bypass actor.** The release creates tags and never moves them, so it needs
nothing this ruleset withholds. An actor listed here could move or delete any
tag.

**`refs/tags/**/*`.** Every tag. A ruleset matches a ref as a path and `*` stops
at a slash, so `refs/tags/v*` would leave a tag with a slash in its name free
to move. `**/*` matches at every depth, the top one included.

## `version-tags.json`, `version-tag-protection`

Only the release names a version. **`creation`** on `refs/tags/v*` and
`refs/tags/v*/**/*`, with the release's App its one bypass actor, so a version
tag made by anyone else is refused while other tags stay open to create. Each
pattern covers what the other misses: `v*` alone leaves `v9/x`, and `v*/**/*`
alone leaves `v9.0.0`. The release reads its last version from these tags, so a
tag it did not make would steer the next release, and under `tag-protection` it
could never be removed.

## The Actions policy, `workflow-lockfile`

Not a ruleset and not in a file: the API can read it and cannot write it, so it
is set by hand in Settings → Actions → Policies.

| field      | value                                 |
| ---------- | ------------------------------------- |
| name       | `workflow-lockfile`                   |
| protection | Require lockfile (`require_lockfile`) |
| target     | all workflows (`~ALL`)                |
| status     | Active                                |

It refuses to start any workflow `.github/workflows/actions.lock` does not
record. A refused run ends as a startup failure that names nothing; the
`Lockfile verifies` check says which workflow is missing.
