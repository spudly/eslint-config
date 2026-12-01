---
'@spudly/eslint-config': minor
---

Promote six rules from `warn` to `error` under the severity policy (issue #27). All six entered at `warn` on 2026-10-24 in the initial package and passed their one-month promotion date (2026-11-24): `max-lines-per-function`, `dot-notation` (JS files) and `no-empty-function` (JS files) in `base`, and `jest/expect-expect`, `jest/no-commented-out-tests` and `jest/no-disabled-tests` in `jest`. Consumers who still carry violations of these rules will now see lint errors instead of warnings on upgrade. (Minor bump per this package's 0.x release practice, where breaking rule changes ride minor.)
