# Rationale: `jsx-no-literals` and `no-create-element`

## `jsx-no-literals` (ported from eslint-plugin-react 7.37.5, MIT — see NOTICE)

The rule bans hard-coded user-facing string literals in JSX so copy flows
through the i18n voice/catalog machinery instead (issue #42; design-system
#539).

Upstream cannot be installed: eslint-plugin-react 7.37.5 (latest) declares
peer `eslint: ^3 || ^4 || ^5 || ^6 || ^7 || ^8 || ^9.7` — no ESLint 10 — the
same failure class that forced the react-native vendoring (#5). The
`@eslint-react` suite this package already depends on has no equivalent
rule. So the rule is ported as a local plugin, following the
coverage-ignore / test-colocation pattern, on ESLint 10 rule APIs
(`context.sourceCode`) with native iteration instead of upstream's
`es-iterator-helpers` polyfills and no new runtime dependency.

Option names and semantics are preserved from upstream (`noStrings`,
`allowedStrings`, `ignoreProps`, `noAttributeStrings`, `elementOverrides`),
with two deliberate adaptations:

1. `restrictedAttributes` (an array of attribute names): when set,
   string-literal attribute values are reported only for the named
   attributes. Upstream's attribute check is blanket under `noStrings` — it
   would ban non-copy attribute strings (`type="button"`, `href`, ids) that
   are not user-facing text. The shipped configuration
   (src/jsx-no-literals.ts) names the user-facing string props from issue
   #42: `aria-label`, `alt`, `placeholder`, `title`. When the option is
   absent or empty, the upstream blanket behavior applies unchanged.
2. A literal containing no letters or numbers (whitespace-only — already
   ignored upstream — punctuation-only, or symbols) is allowed: it is not
   user-facing copy. This is the issue's "narrow, explicit allowlist",
   implemented as one small tested helper rather than an ever-growing
   `allowedStrings` list. The same allowance covers a template literal
   whose quasis carry no letters or numbers (e.g. `` `${count}/${total}` ``
   interpolates values, it does not hard-code copy); a string literal with
   copy inside a template expression is still reported.

One consistency fix over upstream, in the same spirit as adaptation 1: a
string literal in an expression container that is an attribute value
(`title={'…'}`) follows the same `restrictedAttributes` gating as a direct
attribute literal — upstream reports it for every attribute under
`noStrings`, which would ban `type={'button'}` despite the shipped
configuration documenting non-restricted attributes as unflagged.

### Shipped configuration (src/jsx-no-literals.ts)

Folded into the `react` export (following the coverage-ignore and
test-colocation precedents) — not a standalone export, per the small export
surface directed on 2026-10-24.

A blanket `noAttributeStrings` is deliberately NOT used: it would ban
non-copy attribute strings (`type="button"`, `href`, ids) that are not
user-facing text. `restrictedAttributes` names exactly the user-facing
string props from issue #42; more can be added later without a breaking
change.

Consumption (the two forms in issue #42 differ by consumer-side scoping,
which this package does not bake in — no repo-layout globs): the design
system attaches the `react` export across `src/` and exempts Storybook
fixtures through its own `ignores`; the apps attach it to UI code. The
README documents both patterns.

Severity: 'warn' since 2026-11-07 (issue #27 severity policy: a newly
enabled rule starts at 'warn' and promotes to 'error' after one month —
promote on/after 2026-12-07 by the monthly promotion task).

## `no-create-element` (hand-written, issue #75)

Directive (2026-12-04, reviewing design-system PR #1006): component code is
written in JSX, not assembled with `React.createElement` / `createElement`
calls, and not invoked as plain functions either.

What the rule flags, first — direct function-call invocation of a component
(added after review of the first cut caught that the #1006 code never called
`createElement` at all — it invoked components as plain functions inside
JSX: `{RecipeRailSection(props)}`,
`{variant === "guest" ? GuestLead(props) : SignedInLead(props)}`):

1. A `CallExpression` whose callee is an IMPORTED PascalCase identifier
   (named or default import, destructured or plain `require`, or
   `import = require(...)`) from any module other than `react`. The
   defensible line drawn here: imported PascalCase identifiers are treated
   as components when called directly — in this codebase's conventions a
   PascalCase import IS a component (the #1006 pattern: all three callees
   were imported page-section components), and invoking one as a function
   bypasses React's rendering (hooks rules, keys, reconciliation) exactly
   like the JSX it replaces. There is no syntactic evidence available to
   this rule that an imported PascalCase binding is NOT a component, so the
   call is flagged and the allowFiles / allowFunctions carve-outs are the
   escape hatch.
2. A `CallExpression` whose callee is a LOCALLY declared PascalCase binding
   that is a component per the shared detection in
   `src/react-component-detection.ts`: a function declaration or
   arrow/function expression whose own body returns JSX, a declarator
   annotated `FC<...>` / `React.FC<...>`, or a declarator wrapping such a
   function in a call (`memo(...)` / `forwardRef(...)`). Local bindings get
   the stricter test because their bodies are visible: a local PascalCase
   factory or formatter that never returns JSX is NOT a component and is
   never flagged, and neither is a PascalCase class (classes are invoked
   with `new`, which is not a `CallExpression` anyway).

What the rule flags, second — calls that build a React element without JSX,
where the callee provably resolves to React's `createElement`:

1. Member calls on a binding of the `react` module: the default or namespace
   import (`import React from 'react'`, `import * as React from 'react'`), a
   CommonJS `const React = require('react')`, or a TypeScript
   `import React = require('react')` — including the computed form
   `React['createElement'](...)`.
2. Bare calls to a local name bound to React's `createElement`: a named
   import (`import {createElement} from 'react'`, including an alias such
   as `createElement as ce`) or a destructured require
   (`const {createElement} = require('react')`).
3. `React.createElement(...)` with no local `React` binding at all (the
   UMD-global shape) — UNLESS a local declaration or a function parameter
   shadows the name `React`, in which case the reference is not provably
   React's and is left alone.

What the rule deliberately does NOT flag (false-positive guards): bare
`createElement(...)` calls that are not imported from `react` (another
library's factory, a local helper), member calls on any other object
(`document.createElement`, a renderer's `createElement`), and
`cloneElement` or other React members — only element creation is in scope.
For the direct-invocation detection: ordinary lowercase function calls and
hooks (`useX` — lowercase by convention, never PascalCase) are never
flagged, member callees (`ns.Component(...)`) are out of scope, a call
shadowed by a same-named function parameter is left alone, and PascalCase
bindings imported from `react` itself (`React`, `Component`) are not
treated as page components.

Carve-outs live in the rule's OPTIONS, never in hard-coded paths (issue
#75):

- `allowFiles`: glob patterns matched against the linted file's path;
  matching files are exempt entirely. This is where a consumer exempts the
  places that legitimately cannot be JSX (test utilities, non-component
  render helpers).
- `allowFunctions`: names of functions in which element creation is
  allowed; a call with any enclosing function of one of these names is
  exempt (a named render helper that cannot be expressed in JSX).

### Shipped configuration (src/no-create-element.ts)

Folded into the `react` export (following the jsx-no-literals precedent) —
not a standalone export, per the small export surface directed on
2026-10-24. Wiring is at 'warn' (issue #27 severity policy: a newly enabled
rule starts at 'warn' and promotes to 'error' after one month — promote
on/after 2027-01-04 by the monthly promotion task).

A consumer whose test utilities or render helpers legitimately cannot be
JSX overrides the rule entry in its own config with `allowFiles` glob
patterns and/or `allowFunctions` names, e.g.

```ts
rules: {
  'no-create-element/no-create-element': [
    'warn',
    {allowFiles: ['src/test-utils.tsx'], allowFunctions: ['renderWithProviders']},
  ],
}
```
