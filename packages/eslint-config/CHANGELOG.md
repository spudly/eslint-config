# @spudly/eslint-config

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
