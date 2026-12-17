# Rulesets

Two payloads protect this repository's default branch: `main.json` and
`main-history.json`. Two more, for tags, are added with the first release. They
are committed because a ruleset is applied state that lives only on GitHub: it
vanishes silently on a recreate, rename or fork, and nothing in a clone shows it
is gone.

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

| context              | from                    | asserts                                                                         |
| -------------------- | ----------------------- | ------------------------------------------------------------------------------- |
| `Validate PR title`  | `commit-convention.yml` | the title parses as a Conventional Commit                                       |
| `Lint`               | `ci.yml`                | prettier and eslint pass                                                        |
| `Types check`        | `ci.yml`                | svelte-check finds no errors                                                    |
| `Unit tests`         | `ci.yml`                | vitest's server project passes                                                  |
| `Component tests`    | `ci.yml`                | vitest's client project passes, in Chromium                                     |
| `Package builds`     | `ci.yml`                | the showcase builds, svelte-package writes `dist`, and publint passes           |
| `Dependencies audit` | `ci.yml`                | no known vulnerability in the lockfile that `audit-ci.jsonc` does not set aside |
| `Lockfile verifies`  | `ci.yml`                | every workflow is in `actions.lock`, and each locked commit verifies            |

These are job names, from each job's `name:`. A context that never reports does
not error; the branch just waits. Renaming a job turns its gate off without a
word, and a new job not listed here leaves protection reading as complete while
covering less. To change one: relax the rule, merge the change, tighten it
again, and read the rules endpoint back.

`Lint main` is not required. It runs on push and cannot report on a pull
request, so requiring it would leave every pull request waiting.

**`strict_required_status_checks_policy: true`.** A pull request is up to date
with `main` before it merges, so the commit that lands is the one the checks
passed.

**`code_scanning`.** Refuses a pull request that brings a CodeQL error, or a
security finding of medium or higher. It reads the analysis, not a job, which is
why the CodeQL jobs are not contexts above.

**`bypass_actors`: none yet.** One App, the release's, is listed here once it is
installed, and only that App: never a role, which every automation acting for
the owner would inherit.

## `main-history.json`, `main-history-protection`

What no change may do to `main`, in a ruleset of its own because a bypass
reaches every rule in the ruleset that lists it. No bypass actor, ever.

**`deletion`, `non_fast_forward`.** The branch cannot be removed or rewritten.

**`required_linear_history`.** Merge methods are settings, and one API call
brings merge commits back without touching a ruleset. This holds the shape
against that.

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
