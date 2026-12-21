# @spudly/eslint-config

## 1.4.0

### Minor Changes

- 4246092: Reconcile the shared config for eslint-plugin-unicorn v81 (Dependabot bump from v80, PR #162), per Stephen's 2026-12-12 rule-reconciliation directive. The 7 new rules in v81 (`no-adjacent-block-comments`, `no-caught-error-message-rewrite`, `no-magic-escape-sequences`, `no-two-element-array-literal-loop`, `prefer-map-get`, `prefer-named-character-references`, and `prefer-string-coercion`) are enabled at `'warn'` in a new v81 block in `unicorn.ts` (auto-upgrade to `'error'` on 2027-01-21 per the new-rule severity process). The check-rules audit finds no removed, renamed, or newly deprecated rules still configured. Two existing fixtures are updated for v81 semantics: `no-useless-override` now only reports a single rest parameter forwarded as a spread (and, in TypeScript files, only when type information proves the signatures equivalent), so its fixture lints as JavaScript in that form; and `no-useless-undefined` now keeps a bare `return undefined` in typed code without an explicit return annotation, so its fixture exercises the still-useless `yield undefined` form.

## 1.3.0

### Minor Changes

- b4c1a67: Promote `spudly/no-source-reads-in-tests` in the jest preset from 'warn' to 'error' (issue #74). The rule has been at 'warn' since 2026-11-20 under the severity policy (issue #27: new rules warn for one month, then promote); jest-preset consumers eciperay and memorize were verified to report zero warnings for the rule before the flip.

## 1.2.0

### Minor Changes

- f035b4e: Weekly `check-rules` currency run (2026-12-14, issue #2 process): the audit found eight rules with no explicit entry, all from plugin updates since the last run. Six are enabled at `'warn'` per the issue #27 severity policy (promote to `'error'` on/after 2027-01-14): `import-x/avoid-re-export-all`, `import-x/no-self-package-import`, and `import-x/avoid-importing-barrel-files` in `base`, `better-tailwindcss/no-concatenated-classes` in `tailwind`, `n/require-child-process-timeout` in `node`, and `@eslint-react/unstable-exhaustive-deps` in `reactPending`. The last two of these were flagged in the original run and set to `'warn'` by Stephen's decisions during the PR review (2026-12-14). Two are explicitly `'off'` with rationale comments: `import-x/avoid-barrel-files` (already covered by `unicorn/no-barrel-files`; Stephen's decision was to stick with the unicorn rule) and `import-x/avoid-namespace-import` (namespace imports stay acceptable, consistent with `import-x/no-namespace`). No deprecated or removed rules were found.

## 1.1.0

### Minor Changes

- 06444eb: Add `spudly/require-colocated-files`, folded into the `base`
  export at `'warn'`: every non-test source module must have a
  colocated unit test (`<name>.test.<ext>`, with the established
  `.test.e2e.<ext>` and `.spec.<ext>` conventions counting), and
  every component module must additionally have a colocated
  Storybook story (`<name>.stories.<ext>`). Test/story files,
  pure type-only modules, and pure re-export modules are exempt;
  platform-specific modules share the base module's siblings.
  Options are the `tests` and `stories` toggles and an `ignore`
  array of path globs for a host's current gap list.
- 376a5ab: Bump eslint-plugin-unicorn from ^65.0.0 to ^73.0.0 (engines floor raised to node >=22.0.0 to match) and apply Stephen's per-rule review of the v66–v73 additions (issue #139): 152 rules enabled at 'warn' (auto-upgrading to 'error' on 2027-01-11), including the new unicorn/no-barrel-files at 'warn', 9 rules explicitly left 'off', and the carried renames unicorn/no-array-for-each → unicorn/no-for-each ('error') and unicorn/prevent-abbreviations → unicorn/name-replacements ('off'); the deleted unicorn/no-hex-escape is replaced by unicorn/prefer-unicode-code-point-escapes. unicorn/max-nested-calls is ['warn', {max: 3}] for source files and 'off' for test files.
- 6d98e65: Reconcile the shared config for eslint-plugin-unicorn v80 (Dependabot bump from v73, PR #147), per Stephen's 2026-12-12 rule-reconciliation directive. Of the new JS rules in v80, 33 are enabled at `'warn'` in the v80 section of `unicorn.ts` (auto-upgrade to `'error'` on 2027-01-12 per the new-rule severity process); two — `unicorn/no-leading-empty-lines` and `unicorn/prefer-options-parameter` — are left `'off'` per Stephen's individual rule-by-rule review of the v80 additions (2026-12-12). Six more new v80 rules are language-only (JSON/CSS/Markdown/data-file languages this package does not ship a language plugin for) and are explicitly `'off'` by Stephen's decision in the same review, since enabling them makes ESLint reject the config for consumers without the matching language plugin. Final v80 tally: 33 enabled at `'warn'`, 8 `'off'`. The deprecated `unicorn/no-unused-array-method-return` (`'off'`) is carried to its v80 successor `unicorn/no-unused-builtin-method-return` at the same severity, and `unicorn/prefer-explicit-viewport-units` is removed: v80 moved it out of the plugin to `eslint-cssicorn`, which this package does not compose. Nine previously enabled rules that v80 wraps in `checkVueTemplate` (`explicit-length-check`, `no-instanceof-builtins`, `no-negated-array-predicate`, `prefer-array-some`, `prefer-includes`, `prefer-minimal-ternary`, `prefer-regexp-test`, `prefer-simplified-conditions`, `require-spread-parentheses`) are set to `'off'` in the pending section of `unicorn.ts` pending an upstream fix: under ESLint 10.16 in this repo's test/CI environment every one of them crashes on load with unicorn's own "Rule `create` function should return `undefined`, please use `context.on()` instead of return listeners" assertion. Each entry records the severity to restore when the upstream wrapper is fixed, and their per-rule test fixtures were removed with them (fixtures exist only for enabled rules). Two more v80 behavior changes are reconciled in place: `unicorn/no-top-level-side-effects` now passes `{checkUnknownCalls: true}` because v80 flipped that option's default to `false`, which had stopped the rule reporting bare unknown top-level calls (the behavior Stephen's #139 review enabled); and the `unicorn/prefer-math-min-max` fixture gives its operands numeric-literal declarations because v80 only reports the ternary pattern in TypeScript files when the operands are known numbers. Stephen's v80 review also disabled `unicorn/prefer-logical-operator-over-ternary` (`'error'` → `'off'`; its flagged sites are not rewritten), while `unicorn/prefer-ternary` stays at `'error'` and its 32 flagged sites in this repo are rewritten to ternary form (expression-shape only, no behavior change). The versioned unicorn split files (`unicorn-v73.ts`, `unicorn-v73-prefer.ts`, `unicorn-v80.ts`, `unicorn-pending.ts`) are also folded back into the single `unicorn.ts` as headed sections, per Stephen's 2026-12-12 directive — a pure move: the composed effective config is byte-identical before and after (verified via `calculateConfigForFile` snapshots over probe filenames for the unicorn array and the full `base` export), and this repo's own root `eslint.config.ts` now exempts `packages/eslint-config/src/**` from `max-lines` (config files are declarative rule tables — length is data, not complexity).

### Patch Changes

- c19a89c: Ship the `jsx-no-literals` stories/tests exclusion in the shared config (issue #143, promoting eciperay#1125): the `react` export now turns `spudly/no-literals` off for `**/*.stories.{ts,tsx,jsx}`, `**/*.test.{ts,tsx,js,jsx}`, `**/*.spec.{ts,tsx,js,jsx}`, and `**/__tests__/**/*.{ts,tsx,js,jsx}`, so consuming repos inherit the exclusion by version bump instead of wiring it locally. Source files are unaffected — the same literals still warn there.

## 1.0.2

### Patch Changes

- ab63222: Add real-file behavior fixtures for the next alphabetical group of
  type-aware rules after tranche 5 — `@typescript-eslint/no-meaningless-void-operator`,
  `@typescript-eslint/no-mixed-enums`,
  `@typescript-eslint/no-redundant-type-constituents`,
  `@typescript-eslint/no-useless-default-assignment`,
  `@typescript-eslint/non-nullable-type-assertion-style`,
  `@typescript-eslint/only-throw-error`,
  `@typescript-eslint/prefer-promise-reject-errors`, and
  `@typescript-eslint/related-getter-setter-pairs` — following the tagged
  markdown fixture pattern from #116 (issue #124, tranche 6). No
  rule or config behavior changes.
- 4cfd7b7: Narrow `spudly/exact-base-name`'s directory scan: a source file now
  reports only non-lintable orphan companions — snapshots under
  `__snapshots__/` and `*.test.steps.md` files — keeping the
  one-reporter-per-directory dedup (the alphabetically first source
  file) for that narrower scan. Lintable companions (`.test.*`,
  `.test.e2e.*`, `.stories.*`) are no longer reported from sibling
  source files; they are reported only on the orphan file itself,
  via the existing `orphanTest` path, when that file is linted.
- cc20532: Add real-file behavior fixtures for the final group of type-aware
  rules — `@typescript-eslint/dot-notation`,
  `@typescript-eslint/require-await`,
  `@typescript-eslint/restrict-plus-operands`,
  `@typescript-eslint/restrict-template-expressions`,
  `@typescript-eslint/unbound-method`, and
  `@typescript-eslint/use-unknown-in-catch-callback-variable` —
  following the tagged markdown fixture pattern from #116 (issue
  #124, final tranche). No enabled type-aware rule remains without a
  real-file fixture after this tranche. No rule or config behavior
  changes.
- 37b8eb4: Add real-file behavior fixtures for the next alphabetical group of
  type-aware `no-*` rules — `@typescript-eslint/no-array-delete`,
  `@typescript-eslint/no-base-to-string`,
  `@typescript-eslint/no-confusing-void-expression`,
  `@typescript-eslint/no-deprecated`,
  `@typescript-eslint/no-duplicate-type-constituents`,
  `@typescript-eslint/no-for-in-array`,
  `@typescript-eslint/no-generated-empty-object-type`, and
  `@typescript-eslint/no-implied-eval` — following the tagged
  markdown fixture pattern from #116 (issue #124, tranche 5). No
  rule or config behavior changes.
- fe04689: Add real-file behavior fixtures for the type-aware prefer-* family
  of rules — `@typescript-eslint/prefer-find`,
  `@typescript-eslint/prefer-includes`,
  `@typescript-eslint/prefer-nullish-coalescing`,
  `@typescript-eslint/prefer-optional-chain`,
  `@typescript-eslint/prefer-reduce-type-parameter`,
  `@typescript-eslint/prefer-regexp-exec`,
  `@typescript-eslint/prefer-return-this-type`, and
  `@typescript-eslint/prefer-string-starts-ends-with` — following
  the tagged markdown fixture pattern from #116 (issue #124,
  tranche 4). No rule or config behavior changes.
- d3d14eb: Add real-file behavior fixtures for the no-unnecessary family of
  type-aware rules — `@typescript-eslint/no-unnecessary-boolean-literal-compare`,
  `@typescript-eslint/no-unnecessary-condition`,
  `@typescript-eslint/no-unnecessary-template-expression`,
  `@typescript-eslint/no-unnecessary-type-arguments`,
  `@typescript-eslint/no-unnecessary-type-assertion`,
  `@typescript-eslint/no-unnecessary-type-constraint`,
  `@typescript-eslint/no-unnecessary-type-conversion`, and
  `@typescript-eslint/no-unnecessary-type-parameters` — following
  the tagged markdown fixture pattern from #116 (issue #124,
  tranche 3). No rule or config behavior changes.

## 1.0.1

### Patch Changes

- 0a78322: Move the long header explanations of the component-props-tsdoc,
  no-classname-outside-components, no-direct-stacks, and
  no-margin-spacing rules (and the coverage-ignore wrapper) out of
  the source files into `docs/plugin-rationale.md` and
  `docs/config-rationale.md`, leaving short headers with pointers.
  No rule or config behavior changes — this clears every
  `spudly/max-comment-lines` warning in the repo (issue #98,
  tranche 5).
- cc7c1fd: Add real-file behavior fixtures for the promise family of
  type-aware rules — `@typescript-eslint/await-thenable`,
  `@typescript-eslint/no-misused-promises`, and
  `@typescript-eslint/no-misused-spread` — following the tagged
  markdown fixture pattern from #116 (issue #124, tranche 2).
  No rule or config behavior changes.
- 3ac6cfc: Test harness: fixtures tagged `- Real file: yes` in their markdown
  `## Test setup` section now have their Bad/Good snippets materialized
  as real files in a temporary, gitignored in-package project and are
  linted via their real on-disk paths, so type-aware rules can carry
  behavior fixtures (issue #116). The pilot fixture covers
  `@typescript-eslint/no-floating-promises`, including the node:test
  exemption from issue #114; untagged fixtures keep the existing
  virtual-file path untouched.
- 083a31f: Clear the last three lint warnings when this repo lints its own
  TypeScript sources (issue #98, residual burn-down): use nullish
  coalescing (`??`) instead of logical or (`||`) for the
  `sort-styles` rule's option defaults, and use
  `String#includes()` instead of a literal `RegExp#test()` in the
  max-ternary-depth test. No rule or config behavior changes for
  valid inputs — this brings the repo's own lint to zero warnings.
- d744dba: Test coverage: tranche 1 of the type-aware fixture burn-down (issue
  #124) migrates the `@typescript-eslint` no-unsafe family — eleven
  rules from no-unsafe-argument through no-unsafe-unary-minus — to
  tagged markdown fixtures (`- Real file: yes`), following the #116
  pilot's shape: each fixture's Bad snippet triggers its rule and its
  Good snippet does not, linted against the materialized real file in
  the shared on-disk project. `@typescript-eslint/no-unsafe-type-assertion`
  is 'off' in the typescript export, so it carries no fixture.

## 1.0.0

### Major Changes

- a066a8f: Consolidate every custom rule into a single plugin named `spudly`
  (issue #109). The per-rule plugins are removed; all custom rules are
  now registered as `spudly/<rule-name>`:

  - `coverage-ignore/require-description` → `spudly/require-description`
  - `jsx-no-literals/no-literals` → `spudly/no-literals`
  - `test-colocation/exact-base-name` → `spudly/exact-base-name`
  - `component-declaration/component-declaration` → `spudly/component-declaration`
  - `component-props-tsdoc/component-props-tsdoc` → `spudly/component-props-tsdoc`
  - `max-comment-lines/max-comment-lines` → `spudly/max-comment-lines`
  - `max-lines-per-function/max-lines-per-function` → `spudly/max-lines-per-function`
  - `max-ternary-depth/max-ternary-depth` → `spudly/max-ternary-depth`
  - `no-classname-outside-components/no-classname-outside-components` → `spudly/no-classname-outside-components`
  - `no-create-element/no-create-element` → `spudly/no-create-element`
  - `no-direct-stacks/no-direct-stacks` → `spudly/no-direct-stacks`
  - `no-margin-spacing/no-margin-spacing` → `spudly/no-margin-spacing`
  - `no-page-styling/no-page-styling` → `spudly/no-page-styling`
  - `no-source-reads-in-tests/no-source-reads-in-tests` → `spudly/no-source-reads-in-tests`
  - `one-component-per-module/one-component-per-module` → `spudly/one-component-per-module`

  Rule behavior is unchanged; only the registration namespace moved.
  Consumers referencing the old rule IDs must rename them.

### Patch Changes

- 81e5f6a: Dogfood the restored `typescript` section in this repo's own root
  config (issue #98): the repo's TypeScript sources are linted locally
  for the first time, and this changeset covers the behavior-neutral
  fixes the first lint pass produced in the package's own sources
  (autofix-class changes only — no rule behavior changes). The
  remaining findings are tracked as follow-up tranches on #98.
- abd192e: Exclude Storybook stories (`**/*.stories.*`) and test files (`**/*.test.*`) from `jsx-no-literals/no-literals`: they are development fixtures, not shipped UI, so their literal copy does not need to flow through i18n. Non-story, non-test files are unaffected.

## 0.10.1

### Patch Changes

- fc4512b: Exempt the `node:test` entry points (`describe`, `suite`, `test`, `it`, and the `before`/`after`/`beforeEach`/`afterEach` hooks) from `@typescript-eslint/no-floating-promises` via `allowForKnownSafeCalls`. Those calls return promises the test runner owns, so flagging them only forced empty `.catch()` handlers at every call site; any other floating promise still warns.

## 0.10.0

### Minor Changes

- ce4fae8: Add the `component-props-tsdoc/component-props-tsdoc` rule to the
  `react` export (issue #95): every property declared in an exported
  React component's props type must carry a TSDoc block comment with a
  non-empty description, flagged at `warn` (promoting to `error`
  on/after 2027-01-05 per the severity policy). An empty comment or a
  block containing only tags does not satisfy the rule. The props type
  resolves syntactically in the same file — a named type alias or
  interface, an inline object type, or an intersection of those, via
  an `FC<Props>` annotation or the component function's typed first
  parameter. Properties inherited through an interface `extends`
  clause or an intersection's named-type member are checked where
  they are declared, not re-flagged at every consumer, and an
  imported props type is left to its own module.
- 6f2a591: Add a standalone `coverageIgnore` export for the
  `coverage-ignore/require-description` rule (issue #92), available from
  the package root and as `@spudly/eslint-config/coverage-ignore`. The
  rule implementation and its tests were ported from Eciperay's local
  `eslint-rules/coverage-ignore-require-description.ts` in the original
  2026-10-24 port and have shipped folded into `base` at `error` since
  then; what was missing was a way to consume the rule on its own.
  Eciperay consumes it today as its own standalone section 10 block
  rather than through `base`, so the new export — the same config
  array, at the same `error` severity, with no `files` glob — is what
  lets Eciperay delete its local rule files and consume the rule from
  this package directly. The rule stays folded into `base` unchanged,
  and its markdown spec stays at
  `test/rules/coverage-ignore/require-description.md`, the path this
  repo's fixture harness derives the `coverage-ignore/require-description`
  rule id from.
- 3f72698: Add the `max-comment-lines/max-comment-lines` rule to the `base` export
  (issue #84): no comment block may span more than 10 lines, flagged at
  `warn` (promoting to `error` on/after 2027-01-04 per the severity
  policy). A block comment (`/* ... */`, including JSDoc `/** ... */`) is
  measured by its source span, and a run of consecutive standalone line
  comments counts as one block, so splitting a long comment into `//`
  lines does not evade the cap; a blank line, a code line, or a block
  comment breaks a run, and trailing comments neither start nor continue
  one. The cap is configurable through the rule's `max` option (default
  10). Anything needing more than the cap belongs in markdown
  documentation, not in code.
- 491031b: Replace the core `max-lines-per-function` rule in the `base` export with
  the custom `max-lines-per-function/max-lines-per-function` rule (issue
  #97): React components are now exempt from the 30-line function limit,
  because a component's length is driven by its JSX markup, not by logic
  complexity. The custom rule keeps the core rule's identical limit and
  counting (max 30, `skipBlankLines`, `skipComments`) for every
  non-component function — same findings on the same code — and lands at
  `error`, since it strictly narrows the existing core `error` rule (it
  only removes findings, never adds them). A component is a PascalCase
  function whose own body returns JSX, or a PascalCase declarator
  annotated `FC<...>` / `React.FC<...>`, using the detection shared with
  the `component-declaration` and `one-component-per-module` rules; hooks
  and all other functions stay under the limit, including a long helper in
  the same file as a component. The core rule entry is now `off`
  (superseded), the file-level `max-lines` (150) is unchanged, and the
  test-file exemption (issue #29) and the `jest` / `node` export
  exemptions now cover the custom rule as well. Consumers may have
  `eslint-disable` comments for the core rule on components that are no
  longer needed; they can be removed when adopting this release.
- cb5edd6: Add the `max-ternary-depth/max-ternary-depth` rule to the `base`
  export (issue #100): ternaries may nest no more than 2 levels deep,
  flagged at `warn` (promoting to `error` on/after 2027-01-04 per the
  severity policy). Depth counts ConditionalExpressions nested inside
  another ConditionalExpression's consequent or alternate, so an
  else-if style chain in the alternate counts: `a ? x : b ? y : c ? z
: w` is depth 3, and the 5-deep chained ternary that prompted the
  rule is flagged. The cap is configurable through the rule's `max`
  option (default 2). Anything deeper must be rewritten as a function
  with early return statements or a switch block.
- 24551fa: Enable the core `new-cap` rule in the `base` export (issue #82) with its
  default options (`newIsCap: true`, `capIsNew: true`) at `warn`
  (promoting to `error` on/after 2027-01-04 per the severity policy).
  Capitalized functions — classes, constructors, or React components —
  must now be constructed with `new` and never called directly, so
  `Person()` and component-shaped calls such as `Badge(props)` are
  flagged, while `new Person()` and the exempt global built-in
  conversions (`Number(x)`, `String(x)`, and the other built-ins the rule
  exempts by design) pass. The rule was previously held `off` in `base`;
  this is its general net, complementary to the component-specific
  detection in the `react` export's rules (issue #75).
- 672ce68: Add the `no-classname-outside-components/no-classname-outside-components`
  rule as a standalone `noClassnameOutsideComponents` export (issue #93),
  promoted from Eciperay's local
  `eslint-rules/no-classname-outside-components.ts` (section 10a of its
  eslint.config.ts): `className` belongs inside reusable components, so
  scoped files are flagged at `warn` (promoting to `error` on/after
  2027-01-05 per the severity policy). Like `noPageStyling`, the export
  is rules only — no `files:` globs: the consuming repo attaches its own
  paths and states its carve-outs as its own `ignores:`. Eciperay keeps
  its section 10a block shape (app/web TSX files, `src/components` and
  test files carved out) and overrides the severity to `error` in its
  own config when adopting; the local rule's filename gating moves into
  that consumer scoping, so behavior in Eciperay is unchanged.
- faa18db: Add the `no-direct-stacks/no-direct-stacks` rule as a standalone
  `noDirectStacks` export (issue #89), promoted from the design
  system's local `eslintRules/noDirectStacks.mjs` (design-system
  #746): layout composes through the Row/Col/Spacer primitives, so
  JSX elements named `XStack` or `YStack` (including the member form,
  e.g. `<Tamagui.XStack>`) and `styled()` derivations from them are
  now flagged at `warn` (promoting to `error` on/after 2027-01-05 per
  the severity policy). Type-only derivations, aliased stacks, and
  `styled()` derivations from non-stack primitives are deliberately
  not flagged. Like `noPageStyling`, the export is rules only — no
  `files:` globs: the consuming repo attaches its own component,
  view, page, and icon paths and states its allowlist (the Row/Col
  primitives' own implementations, SearchField's retained styled
  container) as its own off blocks, and a consumer already enforcing
  the rule at `error`, like the design system, overrides the
  severity in its own config when adopting.
- d7b9a3c: Add the `no-margin-spacing/no-margin-spacing` rule as a standalone
  `noMarginSpacing` export (issue #90), promoted from the design
  system's local `eslintRules/noMarginSpacing.mjs` (design-system
  #209): inter-item spacing belongs to the parent, so margin props
  on elements and margin keys in style objects are now flagged at
  `warn` (promoting to `error` on/after 2027-01-05 per the severity
  policy). `marginTrim`, padding, gap, and positioning offsets are
  deliberately not flagged. Like `noPageStyling`, the export is
  rules only — no `files:` globs: the consuming repo attaches its
  own widget, view, and page paths and states its exemptions
  (story files) as its own off blocks, and a consumer already
  enforcing the rule at `error`, like the design system, overrides
  the severity in its own config when adopting.
- 747a160: Enable the core `no-void` rule in the `base` export (issue #86) at
  `warn` (promoting to `error` on/after 2027-01-04 per the severity
  policy), and set `@typescript-eslint/no-floating-promises` in the
  `typescript` export to `['warn', {ignoreVoid: false}]` (same promotion
  date). The `void` operator must no longer discard promise return
  values: `void somePromise()` previously silenced
  `no-floating-promises` by default, hiding exactly the
  unhandled-rejection risk that rule exists to surface. Promises must
  now be awaited, returned, or given explicit error handling; during
  the warn ramp, `void` promise sites warn through both rules instead
  of erroring.
- 566ea5f: Add the `no-create-element/no-create-element` rule to the `react` export
  (issue #75): component code must be written in JSX, so building React
  elements with `React.createElement` / `createElement` calls is now
  flagged at `warn` (promoting to `error` on/after 2027-01-04 per the
  severity policy). Only callees provably bound to React's `createElement`
  are flagged — other libraries' `createElement` factories and other
  objects' `createElement` methods are left alone. The rule also flags
  invoking a component as a plain function instead of rendering it in
  JSX (the design-system PR #1006 pattern, e.g. `RecipeRailSection(props)`):
  an imported PascalCase binding called directly is treated as a
  component, while a local PascalCase binding flags only when it is a
  component per the shared detection (returns JSX or is `FC`-typed), so
  local factories, classes, lowercase helpers, and hooks never flag.
  Legitimate
  non-component uses (test utilities, render helpers that cannot be JSX)
  are exempted through the rule's `allowFiles` / `allowFunctions`
  options, which the consuming repo states in its own config.
- c953c1b: Add the `one-component-per-module/one-component-per-module` rule to the
  `react` export (issue #77): a module may export at most one React
  component, and the module (file) must be named after the component it
  exports, flagged at `warn` (promoting to `error` on/after 2027-01-04 per
  the severity policy). Only exported components count — non-exported
  helpers and re-exports (barrels) are fine — and barrel/index modules,
  test files, and story files are exempt by default, with options
  (`exemptIndexFiles`, `exemptTestFiles`, `exemptStoryFiles`,
  `checkFileName`) to switch each treatment off. Component detection is
  shared with the `component-declaration` rule (#76) through a new
  internal `react-component-detection` module.
- ee9a87e: Add the `component-declaration/component-declaration` rule to the `react`
  export (issue #76): React function components must be declared as
  `export const Name: FC<NameProps> = ({...}) => {...}` — a `const`
  declaration, an arrow function, and an `FC<Props>` annotation — so
  `function` declarations for components and untyped arrow components are
  now flagged at `warn` (promoting to `error` on/after 2027-01-04 per the
  severity policy). Non-exported helper components are checked by default
  (the `onlyExported` option exempts them); generic components,
  call-wrapped components (`memo(...)`, `forwardRef(...)`, HOC
  applications), and anonymous components are exempt, since `FC<Props>`
  cannot express them.

### Patch Changes

- 9590ef9: Convert the packages' internal scripts from plain `.mjs` to TypeScript
  run with `tsx` (issue #87): `scripts/runTests.ts` in all three packages
  and `scripts/checkRules.ts` in `@spudly/eslint-config`. The `test` and
  `check-rules` npm scripts now invoke the `.ts` files via `tsx` (already
  a devDependency of each package); behavior is unchanged.

## 0.9.0

### Minor Changes

- 211c017: Promote six rules from `warn` to `error` under the severity policy (issue #27). All six entered at `warn` on 2026-10-24 in the initial package and passed their one-month promotion date (2026-11-24): `max-lines-per-function`, `dot-notation` (JS files) and `no-empty-function` (JS files) in `base`, and `jest/expect-expect`, `jest/no-commented-out-tests` and `jest/no-disabled-tests` in `jest`. Consumers who still carry violations of these rules will now see lint errors instead of warnings on upgrade. (Minor bump per this package's 0.x release practice, where breaking rule changes ride minor.)

## 0.8.0

### Minor Changes

- 4d4a8d1: Restore the real `typescript` section under the side-by-side TypeScript 6 / TypeScript 7 shape (issue #67). The `./typescript` subpath (and the package root) now exports `typescript`: the typescript-eslint parser with `projectService` plus the full `@typescript-eslint/*` rule set ported from section 2 of Eciperay's pre-extraction config, instead of only the interim global ignores.

  **Adoption step for `./typescript` consumers:** the restore is not gated on typescript-eslint shipping TypeScript 7 support, but it does require the side-by-side shape — alias `typescript` to `npm:@typescript/typescript6@^6.0.2` (the lint runtime; it satisfies typescript-eslint's `typescript <6.1.0` peer cap) and install TypeScript 7 as `typescript7` (`npm:typescript@^7.0.2`), running compilation/typecheck via `node ./node_modules/typescript7/bin/tsc`. A plain `typescript@^7` dependency can no longer install this package (peer conflict). Then compose `...typescript` in place of `...typescriptPendingIgnores`. `typescriptPendingIgnores` remains available, marked legacy/interim, for consumers not yet on the side-by-side shape.

## 0.7.1

### Patch Changes

- f85d78e: Document and fixture-prove the TypeScript 7 side-by-side consumer setup (issue #8): alias the resolvable `typescript` to `@typescript/typescript6` for the lint runtime so the `react-pending` export loads, and keep TypeScript 7 installed under a `typescript7` alias for compilation.

## 0.7.0

### Minor Changes

- 59897bd: Add the `no-source-reads-in-tests/no-source-reads-in-tests` rule to the shared `jest` export, at `warn` for test files: a test file that reads a JS/TS source file (for example `readFileSync` on a `.ts`/`.tsx` path, a `src/` directory enumeration, or a local read helper called with a source path) is now reported, because source-string pins protect spelling, not behavior — assert the behavior instead. Reads of data files (`.json`, `.md`, `.css`, `.html`, `package.json`), declaration files (`.d.ts`), and built `dist/` output are not flagged.

## 0.6.0

### Minor Changes

- 0c77c1d: Add the `noPageStyling` export (`@spudly/eslint-config/no-page-styling`),
  carrying the new `no-page-styling/no-page-styling` rule promoted from
  the design system's local copy: files a consumer scopes it to must not
  apply styling directly — no imports from `tamagui` or any `@tamagui/*`
  package, no `className`, and no inline `style` prop — so styling stays
  inside reusable components behind semantic props. The export is
  rules-only with no baked-in file globs; each repo attaches its own
  paths (the design system: `src/pages/**/*.tsx` + `src/views/**/*.tsx`; the apps:
  app source, with provider/theme-bootstrap carve-outs in their adoption
  plans). The rule starts at `warn` under the severity policy and
  promotes to `error` after one month.

## 0.5.1

### Patch Changes

- 271dfbc: Move `@spudly/eslint-config` into `packages/eslint-config/` as this
  repository becomes the shared tooling monorepo. No consumer-visible
  change: the package name, version line, exports, and install contract
  are unchanged, and consumers upgrade with no import changes.

## 0.5.0

### Minor Changes

- fb1c1e8: Enforce no hard-coded user-facing strings for the i18n program: the new `jsx-no-literals/no-literals` rule (in `react`, at `warn` per the severity policy) flags string literals used as JSX children and string literals in the user-facing props `aria-label`, `alt`, `placeholder`, and `title` — including template-literal values in those props — so copy flows through each app's voice/catalog machinery. Literals containing no letters or numbers (punctuation, symbols, whitespace) are allowed, and literals in other attributes (`type`, `href`, ids) are not flagged. The rule is a local port of upstream `react/jsx-no-literals` (eslint-plugin-react cannot be installed under ESLint 10) with upstream option names preserved (`noStrings`, `allowedStrings`, `ignoreProps`, `noAttributeStrings`, `restrictedAttributes`, `elementOverrides`).

## 0.4.0

### Minor Changes

- d0bdc77: Enforce test-file colocation and naming: the new `test-colocation/exact-base-name` rule (in `base`, at `warn` per the severity policy) flags test files whose base name does not exactly match a colocated sibling source file — covering `.test.<ext>` and `.test.e2e.<ext>` tests, `.test.steps.md` manual steps, `.stories.<ext>` files, and `__snapshots__/` files that do not start with the tested file's base name. The jest export now also applies to `**/*.test.e2e.{ts,tsx,js,jsx}` files, and `unicorn/filename-case` no longer flags the `__snapshots__` directory.

### Patch Changes

- abaa41e: Internal test-infrastructure change: the test suite is now TypeScript (run with tsx and typechecked via tsconfig.test.json) instead of JavaScript (.mjs). No consumer-facing config change.

## 0.3.1

### Patch Changes

- 8a78d4e: Test files are now exempt from the line-count rules in the `base` config (issue #29). Files matching the test patterns the config already uses — `*.test.{ts,js,tsx,jsx,cjs}`, `*.spec.{ts,js}`, the jest setup/env filenames (`jest.setup.{ts,js,cjs}`, `jest.env.{ts,js}`, `jest.setupEnv.{ts,js}`), and `__tests__/**/*.{ts,tsx,js,jsx}` — no longer report `max-lines` or `max-lines-per-function`, whatever test framework a consumer runs (previously the exemption only arrived via the `jest` export). Extensions outside those patterns (for example `.test.mjs` or `.spec.tsx`) are not covered, matching the existing patterns. Non-test files keep the current limits unchanged.

## 0.3.0

### Minor Changes

- 26d8657: The issue #4 evaluation of the @eslint-react rules is complete: all 42
  rules that were held `'off'` as undecided in the `reactPending` export
  are now decided. Each was trialled as `'error'` against the design
  system's `src/` tree (41 reported zero findings; `immutability`'s four
  findings are a single design-system site, filed as
  spudly/design-system#135 to refactor before restoration). 39 are now
  `'error'` in `reactPending`, with the trial result recorded on each
  entry. The three type-requiring rules (`no-implicit-children`,
  `no-implicit-key`, `no-implicit-ref`) stay `'off'` with a recorded
  rationale: enabling them crashes lint runs that have no typed parser
  setup, and no consumer runs typed linting today — they are flagged
  for re-evaluation at restoration (issue #8), when typed linting
  exists.

  Hooks-source decision, also recorded in the source: the classic hooks
  rules stay with eslint-plugin-react-hooks (`@eslint-react`'s
  `rules-of-hooks`/`exhaustive-deps` stay `'off'`), and for the React
  Compiler diagnostics that exist under both namespaces, the
  @eslint-react versions are the single source — the react-hooks
  duplicates in the `react` export stay `'off'` by decision so nothing
  double-reports when `reactPending` is restored.

  No consumer's effective config changes today: `reactPending` is still
  composed nowhere (restoration remains tracked by issue #8), and the
  composed exports are untouched.

### Patch Changes

- 1a4af18: Source-only cleanup with no behavior change: four unicorn rules are now
  explicitly `'off'` in the unicorn block instead of `'error'`.

  `unicorn/empty-brace-spaces`, `unicorn/no-nested-ternary`,
  `unicorn/number-literal-case`, and `unicorn/template-indent` were set to
  `'error'` at the source, but the eslint-config-prettier block composed
  last in `base` already turned every one of them off — so the effective
  config consumers receive has always had them off, while the source
  read as if they were on. Each entry is now `'off'` with a rationale
  comment, so the source matches the effective config.

  The effective config is unchanged, verified by composing every export
  (`base`, `jest`, `node`, `react`, `reactNative`, `tailwind`,
  `typescriptPendingIgnores`, `reactPending`) through ESLint's
  `calculateConfigForFile` over probe filenames before and after the
  change: the full rule sets are identical for every export.

- 54d3b31: Test-only change (no published files change — the tarball ships only
  `dist`): the behavior tests are now markdown-driven. Every enabled
  rule has one markdown file under `test/rules/` that serves as its
  documentation and its behavior fixture at the same time (description,
  the rule's configured entry, and Bad/Good snippets linted with the
  real ESLint class under the composed export). A strict, dependency-
  free parser plus a data-driven harness replace the seven hand-written
  behavior tests from the Option A suite; a coverage test enumerates
  every enabled rule across all exports and fails if one lacks a
  fixture, so the weekly check-rules flow now demands a fixture and
  doc for every newly enabled rule. Rules no snippet can honestly
  trigger document why in a Not snippet-testable section and are
  reported as documented skips. Composition and smoke tests are
  unchanged; no rule or export behavior changes.
- e4d1af6: Test-only change (no published files change — the tarball ships only
  `dist`): implement the Option A testing strategy from issue #3. The
  suite gains XO-style behavior fixtures for the high-value rule groups
  (one per export), targeted composition assertions (plugin
  registrations, the groups folded into `base`, fold ordering, the
  Prettier block last — no full snapshots), and an airbnb-style consumer
  smoke covering every export in `package.json`. Completeness auditing
  stays with `check-rules`; no rule or export behavior changes.

## 0.2.0

### Minor Changes

- 6c413a8: The @eslint-react rules are temporarily disabled pending TypeScript 7
  compatibility, mirroring the typescript-eslint treatment. In 0.1.0 the
  `react` export crashed on load for every TypeScript 7 consumer:
  @eslint-react's plugin chain (eslint-plugin-react-x -> ts-api-utils)
  reads `ts.TypeFlags` at module init, which TypeScript 7 does not
  expose (issue #8). The full @eslint-react configuration — every rule,
  severity, and rationale comment, preserved verbatim — moves out of
  `react` into a new subpath-only export, `reactPending`
  (`@spudly/eslint-config/react-pending`), which no consumer composes
  yet; it is deliberately not re-exported from the package root, so
  root imports stay loadable under TypeScript 7. The `react` export
  still ships the eslint-plugin-react-hooks rules. When an upstream
  @eslint-react release adds TypeScript 7 compatibility, the pending
  block folds back into `react` and the rules return with a normal
  release — guarded by a new TypeScript 7 consumer-fixture test that
  installs the packed package next to typescript@^7 and asserts the
  composed exports load and lint there.

## 0.1.0

### Minor Changes

- 57e1ec2: Initial release (0.1.0): a shared ESLint 10 flat config for Eciperay,
  Memorize, and the design system, ported from Eciperay's
  eslint.config.ts with a deliberately small export surface — `base`
  (core rules + import-x + unicorn + CommonJS overrides +
  eslint-comments + the coverage-ignore custom rule + Prettier),
  `react` (rebuilt on @eslint-react/eslint-plugin, the ESLint
  10-compatible successor path for eslint-plugin-react, which has no
  ESLint 10 release), `reactNative` (rules vendored from
  eslint-plugin-react-native 5.0.0, MIT, and adapted to ESLint 10 APIs),
  `node` (eslint-plugin-n, rules only — consumers attach their own
  server paths), `jest`, `tailwind`, and `typescriptPendingIgnores` for
  the interim period until typescript-eslint supports TypeScript 7.
  The package bakes in no repo directory layout: scoped rule groups
  carry rules only, and each consuming repo attaches its own `files:`
  globs.

### Patch Changes

- 6e87f54: Add the `check-rules` config-currency audit (issue #2): a script that
  reports deprecated, removed/unknown, and missing rules across the
  composed config and exits non-zero on any finding, plus the first
  audit's resolutions — 118 deprecated/removed entries deleted (all
  'off', so no behavior change) and three deprecated unicorn rules
  migrated to their successors at 'error' (no-array-push-push →
  prefer-single-call, no-instanceof-array → no-instanceof-builtins,
  no-length-as-slice-end → no-unnecessary-slice-end; successors cover
  more cases). The audit runs clean after this change.
