# React and React Native rationale

Long-form rationale moved out of source comments so comment blocks in
code stay short. The source files keep a short summary and point here.

## Vendored react-native plugin (`src/react-native-plugin/`)

Vendored from eslint-plugin-react-native 5.0.0 (MIT — see the package
NOTICE). Upstream 5.0.0 is the latest release and caps its peer range
at eslint ^9, so it cannot be installed alongside ESLint 10. The seven
rules are vendored with the removed ESLint 10 rule-context APIs adapted
(`context.getSourceCode()` -> `context.sourceCode`,
`context.getFilename()` -> `context.filename`, `context.getScope()`
fallbacks dropped; scope resolution uses
`context.sourceCode.getScope(node)`, available since ESLint 8.40).

Not ported: upstream's legacy `environments.react-native` globals (from
eslint-plugin-react-native-globals) — consumers never used the
environment, only the rules.

The prototype-based upstream `Components` utility was ported to a
TypeScript class with identical behavior.

## `src/react-native.ts`

Severities match the source configuration exactly: five rules on, two
off. `sort-styles` is off because it is a stylistic preference and
logical grouping is preferable. `split-platform-components` is off
because platform differences are handled programmatically with
`Platform.select`.

## `src/react.ts` — why only react-hooks loads today

The @eslint-react rule set that used to sit alongside the hooks rules
here is held in the pending export (`src/react-pending.ts`) because
@eslint-react's plugin chain — eslint-plugin-react-x importing
ts-api-utils, which reads `ts.TypeFlags` at module init — crashes on
load for any consumer whose resolvable TypeScript is 7.x (issue #8).
The decision (2026-10-24) gives it the typescript-eslint treatment:
disabled until an upstream release adds TypeScript 7 compatibility,
then restored by composition — the pending block folds back into
`src/react.ts` and the full React rule set returns.

What remains in `src/react.ts` is ported from sections 5 and 12 of the
source eslint.config.ts: the two classic hooks rules as 'error' (the
app section's severity; the web section used 'warn' for
exhaustive-deps — consumers can override per file set), plus the
react-hooks 7 (React Compiler) rule set held 'off', which preserves
prior lint behavior exactly. The Compiler diagnostics that also exist
in @eslint-react were evaluated in issue #4 (2026-10-24): the
@eslint-react versions in `src/react-pending.ts` are the chosen single
source for them, so their react-hooks duplicates (static-components,
use-memo, immutability, globals, refs, set-state-in-effect,
error-boundaries, purity, set-state-in-render, unsupported-syntax)
stay 'off' by decision, not undecided — enabling both namespaces would
double-report the same patterns. The remaining react-hooks 7 additions
are still 'off', awaiting individual evaluation.

The final blocks of `src/react.ts` are the local-plugin rules folded in
from `src/jsx-no-literals.ts` (issue #42), `src/no-create-element.ts`
(issue #75), `src/component-declaration.ts` (issue #76), and
`src/one-component-per-module.ts` (issue #77): local plugins with no
dependency chain, so they load under TypeScript 7 today, unlike the
pending @eslint-react set.

## `src/react-pending.ts` — the pending @eslint-react blocks

Preserved verbatim, but not composed by any consumer yet. This is the
React half of the interim state described in `src/typescript.ts`, held
for the same reason and under the same policy (decision, 2026-10-24:
treat it exactly the way typescript-eslint was treated — keep it
disabled until a compatible upstream version lands, and track
restoration).

Why it cannot load today (issue #8): the `react` export used to
register @eslint-react/eslint-plugin alongside the hooks rules. That
plugin's eslint-plugin-react-x member imports ts-api-utils at module
top level, and ts-api-utils reads `ts.TypeFlags` during initialization.
TypeScript 7's JS API exposes no TypeFlags, so the import throws
`TypeError: Cannot read properties of undefined (reading 'Intrinsic')`
for every consumer whose resolvable typescript is 7.x — all three
target repos. The rules are plain data; only the plugin import is
toxic, so the full configuration is preserved there with its plugin
registration, severities, and rationale comments intact, in an export
nobody composes yet. Restoration is a composition change, not a
rewrite.

Why subpath-only: this export is deliberately NOT re-exported from the
package root (`src/index.ts`). Re-exporting it would re-poison every
root import under TS7 — the exact failure of issue #8 — so it ships
only as `@spudly/eslint-config/react-pending`.
test/ts7Consumer.test.ts guards both halves: the composed exports must
load under typescript@7, and this one must NOT (yet).

RESTORE PATH: when an @eslint-react / eslint-plugin-react-x release
ships whose ts-api-utils chain initializes under TypeScript 7.x —
proven by the TS7 consumer fixture, whose pending tripwire flips red
the day this export loads — merge the block back into `src/react.ts`
(plugin registration plus rules, alongside the hooks rules), delete the
pending file and the `./react-pending` subpath, and the full React rule
set returns in every consumer with one package release.

### Migration notes (moved from src/react.ts with the rules)

The pending rules were built on @eslint-react/eslint-plugin (ESLint
React). They are ported from sections 5 (react part) and 8c of the
source eslint.config.ts, which configured eslint-plugin-react. That
plugin has no ESLint 10 release (7.37.5 caps its peer range at
eslint ^9.7), so the React rules were migrated to @eslint-react
following ESLint React's official migration guide
(https://eslint-react.xyz/docs/migrating-from-eslint-plugin-react).

House style is preserved: every @eslint-react rule is explicitly listed
with a rationale comment — no preset is extended. Rules that were
'error' under eslint-plugin-react stay 'error' wherever an equivalent
exists. @eslint-react rules with no eslint-plugin-react counterpart
were held 'off' pending individual evaluation (the same policy as
section 12 of the source config); that evaluation is COMPLETE
(issue #4, 2026-10-24): each such rule was trialled as 'error' against
the design system's src/ tree: 39 are now 'error' with their finding
counts recorded, and the three type-requiring rules
(no-implicit-children, no-implicit-key, no-implicit-ref) stay 'off'
with the typed-linting rationale recorded on their entries, alongside
the two hooks rules and the two rules with substantive 'off' reasons
(no-class-component, rsc-function-definition). No undecided entries
remain.

Hooks-source decision (issue #4): eslint-plugin-react-hooks stays the
source for the two classic hooks rules (rules-of-hooks,
exhaustive-deps), so @eslint-react's versions stay 'off'. For the React
Compiler diagnostics that exist under both namespaces (purity,
immutability, refs, globals, static-components, set-state-in-effect,
set-state-in-render, error-boundaries, unsupported-syntax, use-memo),
the @eslint-react versions enabled in the pending export are the single
source when it is restored; the react-hooks duplicates in
`src/react.ts` stay 'off' (recorded there) so nothing double-reports.

Dropped eslint-plugin-react rules (no @eslint-react equivalent):

- react/jsx-filename-extension (was error) — upstream offers this only
  as a custom rule via @eslint-react/kit. The .tsx-only JSX convention
  is unenforced for now.
- react/jsx-no-duplicate-props (was error) — kit-only upstream; no
  built-in equivalent.
- react/jsx-no-undef (was error) — ESLint 10 tracks JSX references
  natively, so the rule is unnecessary.
- react/jsx-uses-vars (was error) — native in ESLint 10, same reason.
- react/jsx-uses-react (was off) — native in ESLint 10, same reason.
- react/no-is-mounted (was error) — no equivalent; legacy
  class-component rule, and this codebase has no class components.
- react/no-string-refs (was error) — kit-only upstream; legacy (string
  refs are a pre-hooks API).
- react/no-unescaped-entities (was error) — no equivalent in
  @eslint-react. App JSX text is also policed by the vendored
  react-native/no-raw-text rule (see the reactNative export).
- react/require-render-return (was error) — no equivalent; legacy
  class-component rule.
- The prop-types family, the JSX formatting family (Prettier's job),
  and the remaining class-component rules that were 'off' are not
  carried over; the @eslint-react rule set replaces them.

Also dropped: `settings: {react: {version: 'detect'}}` — @eslint-react
does not use react version settings.

Section 5 vs 8c in the source: the app section enabled the full rule
list with react-hooks/exhaustive-deps as 'error'; the web section (8c)
enabled a subset with exhaustive-deps as 'warn'. The react-hooks rules
live in `src/react.ts` and follow the app section; consumers can
override exhaustive-deps to 'warn' for web code the way the source
config did.

## `src/react-component-detection.ts`

Shared syntactic React-component detection for this package's
hand-written rules (`component-declaration`, issue #76, and
`one-component-per-module`, issue #77). Neither rule has type
information, so detection is a documented heuristic, shared so the two
rules can never drift on what a component is:

A component is a PascalCase-named function — declaration, function
expression, or arrow — whose own body returns JSX (a JSX element or
fragment, possibly inside a conditional/logical expression in a
`return` or as an arrow's expression body), without crossing a nested
function boundary. A PascalCase declarator annotated `FC<...>` /
`React.FC<...>` is a component by declaration, whatever its
initializer's body looks like. PascalCase helpers that never return JSX
(factories, formatters) are not components, and neither are lowercase
functions.
