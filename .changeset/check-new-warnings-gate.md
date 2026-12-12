---
'@spudly/tooling': minor
---

Add the `check-new-warnings` command (issue #138, host tranche): it runs ESLint with the JSON formatter, intersects the results with the PR diff hunks against the merge base of the target branch, reports only warnings on added/changed lines, and exits non-zero on any hit — no third-party GitHub Action dependency. The common check contract that `check-drift` enforces now also requires a `check-new-warnings` script in every consumer repo, and this repo's own CI runs the gate on pull requests.
