---
'@spudly/eslint-config': minor
---

Promote `spudly/no-source-reads-in-tests` in the jest preset from 'warn' to 'error' (issue #74). The rule has been at 'warn' since 2026-11-20 under the severity policy (issue #27: new rules warn for one month, then promote); jest-preset consumers eciperay and memorize were verified to report zero warnings for the rule before the flip.
