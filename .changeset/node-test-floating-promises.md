---
'@spudly/eslint-config': patch
---

Exempt the `node:test` entry points (`describe`, `suite`, `test`, `it`, and the `before`/`after`/`beforeEach`/`afterEach` hooks) from `@typescript-eslint/no-floating-promises` via `allowForKnownSafeCalls`. Those calls return promises the test runner owns, so flagging them only forced empty `.catch()` handlers at every call site; any other floating promise still warns.
