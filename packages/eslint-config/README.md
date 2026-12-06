# @spudly/eslint-config

Shared ESLint 10 flat config for Spudly repos (Eciperay, Memorize, and
the design system). The rule sets are ported from Eciperay's
`eslint.config.ts` — where every rule from every plugin is explicitly
configured with its rationale recorded inline — and packaged as
composable pieces so each repo composes only the subsets that apply to
the code it actually has.

## Install

Consumers install ESLint and this config; every plugin is a dependency
of this package, so nothing else needs to be installed (except Jest —
see the `jest` note below).

```sh
npm install --save-dev eslint@^10 @spudly/eslint-config
```

The `@spudly` scope lives on GitHub Packages; consumers need the same
`.npmrc` the `@spudly/ui` package uses:

```
@spudly:registry=https://npm.pkg.github.com
```

with a `NODE_AUTH_TOKEN` (classic PAT with `read:packages`, or the `gh`
CLI token) available at install time — the same setup as `@spudly/ui`.

Peer requirements: `eslint` `^10.0.0`, Node `>=20.19.0` (the floor set
by `@eslint-react/eslint-plugin` v5).

## Usage

```ts
import {
  base,
  coverageIgnore,
  jest,
  node,
  noMarginSpacing,
  noClassnameOutsideComponents,
  noPageStyling,
  react,
  reactNative,
  tailwind,
  typescript,
} from '@spudly/eslint-config';

export default [
  // Repo-local ignores (dist, node_modules, generated code) go here.
  ...typescript, // typescript-eslint section (side-by-side shape, see below)
  ...base, // core + import-x + unicorn + CJS overrides + coverage-ignore
  // Consumers that do not take `base` can take the coverage-ignore
  // rule on its own instead: `...coverageIgnore` (issue #92). Do not
  // compose both — `base` already includes it.
  ...react,
  ...reactNative,
  // `node` is rules-only: attach your own server directories.
  ...node.map(block => ({
    ...block,
    files: ['packages/server/**', 'packages/mcp-server/**'],
  })),
  // `noMarginSpacing` is rules-only too: attach the component
  // directories whose files must not carry margin spacing.
  ...noMarginSpacing.map(block => ({
    ...block,
    files: ['src/widgets/**/*.tsx', 'src/views/**/*.tsx', 'src/pages/**/*.tsx'],
  })),
  // `noClassnameOutsideComponents` is rules-only too: attach the
  // non-component directories whose files must not set `className`.
  ...noClassnameOutsideComponents.map(block => ({
    ...block,
    files: ['packages/app/src/**/*.tsx', 'packages/web/src/**/*.tsx'],
    ignores: ['**/src/components/**', '**/*.test.tsx'],
  })),
  // `noPageStyling` is rules-only too: attach the directories whose
  // files must not style directly (pages/views, or app source).
  ...noPageStyling.map(block => ({
    ...block,
    files: ['src/pages/**/*.tsx', 'src/views/**/*.tsx'],
  })),
  ...jest,
  ...tailwind,
];
```

Each export is an array of flat-config objects. **This package
carries no repo-layout path overrides** (Stephen, 2026-10-24): the
only `files:`/`ignores:` globs inside the package are
extension/language patterns (plus Jest's own naming conventions in
the `jest` export). Rule groups that need directory scoping — the
`node` server rules — ship as rules-only exports, and each consuming
repo attaches its own paths by mapping `files` onto the returned
blocks, as in the example above.

Every export is also available as a subpath import with a default
export, e.g. `import base from '@spudly/eslint-config/base'`. One
export exists ONLY as a subpath — `reactPending` (see its section
below).

## Exports

| Export                         | Subpath                                                 | Contents                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Source in Eciperay's config                               |
| ------------------------------ | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `base`                         | `@spudly/eslint-config/base`                            | Everything every repo shares: all 292 core ESLint rules explicitly configured; JS-file re-enables for rules superseded by @typescript-eslint; eslint-plugin-import-x and eslint-plugin-unicorn, every rule explicit; the `.cjs` CommonJS overrides; eslint-comments discipline (a reason is required on every inline disable); the `coverage-ignore/require-description` custom rule; the `max-comment-lines/max-comment-lines` custom rule at `warn` (no comment block longer than 10 lines, issue #84); the `max-lines-per-function/max-lines-per-function` custom rule at `error` (the core rule's 30-line function limit, with React components exempt, issue #97); the core `new-cap` rule at `warn` (capitalized functions — classes, constructors, or components — must be constructed with `new`, never called directly; the global built-in conversions such as `Number(x)` are exempt, issue #82); eslint-config-prettier last | Sections 1, 1b, 3, 4, 4a, 10, 11, 12 (unicorn part), 13   |
| `coverageIgnore`               | `@spudly/eslint-config/coverage-ignore`                 | The ported `coverage-ignore/require-description` rule at `error` on its own (issue #92): every `istanbul ignore` / `c8 ignore` comment must include a `-- reason`. The same config array that is folded into `base` — compose one or the other, not both. No `files:` glob, exactly as Eciperay's section 10 applies it. For consumers (like Eciperay today) that take this rule as a standalone block rather than through `base`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Section 10                                                |
| `react`                        | `@spudly/eslint-config/react`                           | eslint-plugin-react-hooks, every rule explicit: the classic rules at `error`, the react-hooks 7 additions held `off`; plus the ported `jsx-no-literals/no-literals` rule at `warn` (no hard-coded user-facing strings, issue #42), the `no-create-element/no-create-element` rule at `warn` (no building React elements without JSX, issue #75), and the `component-declaration/component-declaration` rule at `warn` (function components must be const arrow functions typed with `FC<Props>`, issue #76), and the `one-component-per-module/one-component-per-module` rule at `warn` (a module exports at most one React component, named after the module, issue #77), and the `component-props-tsdoc/component-props-tsdoc` rule at `warn` (every prop of an exported component's props type must have a TSDoc description, issue #95). The `@eslint-react` rules moved to `reactPending` pending TS7 support (see below)           | Sections 5 (react part), 8c, 12 (react-hooks part)        |
| `reactPending`                 | `@spudly/eslint-config/react-pending`                   | The full `@eslint-react` rule set, every rule explicit, preserved verbatim — **pending, composed nowhere yet**: @eslint-react's plugin chain crashes on load under TypeScript 7 (issue #8). **Subpath-only**, deliberately not exported from the package root, so root imports stay TS7-safe (see below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Sections 5 (react part), 8c                               |
| `reactNative`                  | `@spudly/eslint-config/react-native`                    | The 7 react-native rules, **vendored** (see below): 5 on, 2 off, matching Eciperay severities                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Section 5 (react-native part)                             |
| `node`                         | `@spudly/eslint-config/node`                            | eslint-plugin-n for server code, every rule explicit, plus the Oct 2026 additions held `off`. **Rules only — no `files:` globs**; the consuming repo attaches its own server paths (see Usage)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Sections 6, 12 (n part)                                   |
| `noMarginSpacing`              | `@spudly/eslint-config/no-margin-spacing`               | The ported `no-margin-spacing/no-margin-spacing` rule at `warn` (no margin props and no margin keys in style objects in scoped files, issue #90). **Rules only — no `files:` globs**; the consuming repo attaches its own widget/view/page paths and states its exemptions as its own off blocks (see Usage and Custom rules)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | design-system `eslintRules/noMarginSpacing.mjs` (#209)    |
| `noPageStyling`                | `@spudly/eslint-config/no-page-styling`                 | The ported `no-page-styling/no-page-styling` rule at `warn` (no direct Tamagui imports, no `className`, no inline `style` in scoped files, issue #60). **Rules only — no `files:` globs**; the consuming repo attaches its own page/view or app paths (see Usage and Custom rules)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | design-system `eslintRules/noPageStyling.mjs` (#119/#297) |
| `noDirectStacks`               | `@spudly/eslint-config/no-direct-stacks`                | The ported `no-direct-stacks/no-direct-stacks` rule at `warn` (no direct `XStack`/`YStack` elements and no `styled()` derivations from them in scoped files, issue #89). **Rules only — no `files:` globs**; the consuming repo attaches its own component/view/page/icon paths and states its allowlist as its own off blocks (see Usage and Custom rules)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | design-system `eslintRules/noDirectStacks.mjs` (#746)     |
| `base`                         | `@spudly/eslint-config/base`                            | Everything every repo shares: all 292 core ESLint rules explicitly configured; JS-file re-enables for rules superseded by @typescript-eslint; eslint-plugin-import-x and eslint-plugin-unicorn, every rule explicit; the `.cjs` CommonJS overrides; eslint-comments discipline (a reason is required on every inline disable); the `coverage-ignore/require-description` custom rule; the `max-comment-lines/max-comment-lines` custom rule at `warn` (no comment block longer than 10 lines, issue #84); the `max-lines-per-function/max-lines-per-function` custom rule at `error` (the core rule's 30-line function limit, with React components exempt, issue #97); the core `new-cap` rule at `warn` (capitalized functions — classes, constructors, or components — must be constructed with `new`, never called directly; the global built-in conversions such as `Number(x)` are exempt, issue #82); eslint-config-prettier last | Sections 1, 1b, 3, 4, 4a, 10, 11, 12 (unicorn part), 13   |
| `coverageIgnore`               | `@spudly/eslint-config/coverage-ignore`                 | The ported `coverage-ignore/require-description` rule at `error` on its own (issue #92): every `istanbul ignore` / `c8 ignore` comment must include a `-- reason`. The same config array that is folded into `base` — compose one or the other, not both. No `files:` glob, exactly as Eciperay's section 10 applies it. For consumers (like Eciperay today) that take this rule as a standalone block rather than through `base`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Section 10                                                |
| `react`                        | `@spudly/eslint-config/react`                           | eslint-plugin-react-hooks, every rule explicit: the classic rules at `error`, the react-hooks 7 additions held `off`; plus the ported `jsx-no-literals/no-literals` rule at `warn` (no hard-coded user-facing strings, issue #42), the `no-create-element/no-create-element` rule at `warn` (no building React elements without JSX, issue #75), and the `component-declaration/component-declaration` rule at `warn` (function components must be const arrow functions typed with `FC<Props>`, issue #76), and the `one-component-per-module/one-component-per-module` rule at `warn` (a module exports at most one React component, named after the module, issue #77), and the `component-props-tsdoc/component-props-tsdoc` rule at `warn` (every prop of an exported component's props type must have a TSDoc description, issue #95). The `@eslint-react` rules moved to `reactPending` pending TS7 support (see below)           | Sections 5 (react part), 8c, 12 (react-hooks part)        |
| `reactPending`                 | `@spudly/eslint-config/react-pending`                   | The full `@eslint-react` rule set, every rule explicit, preserved verbatim — **pending, composed nowhere yet**: @eslint-react's plugin chain crashes on load under TypeScript 7 (issue #8). **Subpath-only**, deliberately not exported from the package root, so root imports stay TS7-safe (see below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Sections 5 (react part), 8c                               |
| `reactNative`                  | `@spudly/eslint-config/react-native`                    | The 7 react-native rules, **vendored** (see below): 5 on, 2 off, matching Eciperay severities                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Section 5 (react-native part)                             |
| `node`                         | `@spudly/eslint-config/node`                            | eslint-plugin-n for server code, every rule explicit, plus the Oct 2026 additions held `off`. **Rules only — no `files:` globs**; the consuming repo attaches its own server paths (see Usage)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Sections 6, 12 (n part)                                   |
| `noPageStyling`                | `@spudly/eslint-config/no-page-styling`                 | The ported `no-page-styling/no-page-styling` rule at `warn` (no direct Tamagui imports, no `className`, no inline `style` in scoped files, issue #60). **Rules only — no `files:` globs**; the consuming repo attaches its own page/view or app paths (see Usage and Custom rules)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | design-system `eslintRules/noPageStyling.mjs` (#119/#297) |
| `tailwind`                     | `@spudly/eslint-config/tailwind`                        | eslint-plugin-better-tailwindcss (pinned 4.5.0, the version the source config was tuned against)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Sections 8, 8a                                            |
| `typescript`                   | `@spudly/eslint-config/typescript`                      | The real typescript-eslint section: parser (`projectService`) + every `@typescript-eslint/*` rule explicitly configured, restored under the side-by-side TS6/TS7 shape (issue #67, see below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Section 2                                                 |
| `typescriptPendingIgnores`     | `@spudly/eslint-config/typescript`                      | Global ignores for `*.ts`/`*.tsx`/`*.mts`/`*.cts` — **legacy/interim**, kept only for consumers not yet on the side-by-side shape (see below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Top-of-file ignores block                                 |
| `jest`                         | `@spudly/eslint-config/jest`                            | eslint-plugin-jest for test/setup files (with the core/unicorn relaxations Eciperay applies in test scope), every rule explicit, plus the Oct 2026 additions held `off`, plus the ported `no-source-reads-in-tests/no-source-reads-in-tests` rule at `warn` (issue #59). Scoped by Jest naming conventions only (test/spec suffixes, `jest.setup*` filenames, `__tests__/`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Sections 7, 12 (jest part)                                |
| `jest`                         | `@spudly/eslint-config/jest`                            | eslint-plugin-jest for test/setup files (with the core/unicorn relaxations Eciperay applies in test scope), every rule explicit, plus the Oct 2026 additions held `off`, plus the ported `no-source-reads-in-tests/no-source-reads-in-tests` rule at `warn` (issue #59). Scoped by Jest naming conventions only (test/spec suffixes, `jest.setup*` filenames, `__tests__/`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Sections 7, 12 (jest part)                                |
| `tailwind`                     | `@spudly/eslint-config/tailwind`                        | eslint-plugin-better-tailwindcss (pinned 4.5.0, the version the source config was tuned against)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Sections 8, 8a                                            |
| `typescript`                   | `@spudly/eslint-config/typescript`                      | The real typescript-eslint section: parser (`projectService`) + every `@typescript-eslint/*` rule explicitly configured, restored under the side-by-side TS6/TS7 shape (issue #67, see below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Section 2                                                 |
| `typescriptPendingIgnores`     | `@spudly/eslint-config/typescript`                      | Global ignores for `*.ts`/`*.tsx`/`*.mts`/`*.cts` — **legacy/interim**, kept only for consumers not yet on the side-by-side shape (see below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Top-of-file ignores block                                 |
| `noClassnameOutsideComponents` | `@spudly/eslint-config/no-classname-outside-components` | The ported `no-classname-outside-components/no-classname-outside-components` rule at `warn` (no `className` outside reusable components in scoped files, issue #93). **Rules only — no `files:` globs**; the consuming repo attaches its own non-component paths and states its component/test carve-outs as its own `ignores:` (see Usage and Custom rules)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Section 10a                                               |

### Which repos use which subsets (planned adoption)

- **Eciperay**: everything — it is the source of the rule sets.
- **Memorize**: `typescript`, `base`, `react`,
  `reactNative`, `jest`. No server (no `node`), no Tailwind.
- **Design system**: `typescript`, `base`, `react`.
  A library, not an app: no `node`, no `jest` (tests run on
  `node --test`), no Tailwind, and the react-native app-screen rules
  don't fit library primitives.

## React: the @eslint-react migration

Eciperay's config used `eslint-plugin-react`, whose latest release
(7.37.5) caps its peer range at `eslint@^9.7` — there is no ESLint 10
release, which is what blocked Eciperay's ESLint 10 upgrade (PR #117).
The `react` export is therefore built on
[`@eslint-react/eslint-plugin`](https://eslint-react.xyz) v5 (requires
ESLint >= 10, Node >= 20.19), following ESLint React's
[official migration guide](https://eslint-react.xyz/docs/migrating-from-eslint-plugin-react).
`eslint-plugin-react-hooks` is kept as-is — it already supports
ESLint 10.

Rules that were `error` stay `error` wherever an equivalent exists,
e.g. `react/jsx-key` -> `@eslint-react/no-missing-key`,
`react/jsx-no-comment-textnodes` -> `@eslint-react/jsx-no-comment-textnodes`,
`react/no-children-prop` -> `@eslint-react/jsx-no-children-prop`,
`react/display-name` -> `@eslint-react/no-missing-component-display-name`

- `@eslint-react/no-missing-context-display-name` (the guide's split
  equivalent), and `react/no-deprecated` -> its split equivalents
  (`no-component-will-*`, `dom-no-render`, `dom-no-hydrate`, ...).

Dropped, with the reason recorded in `src/react-pending.ts`:

- `react/jsx-no-undef`, `react/jsx-uses-vars`, `react/jsx-uses-react` —
  ESLint 10 tracks JSX references natively; the rules are unnecessary.
- `react/jsx-filename-extension`, `react/jsx-no-duplicate-props` —
  upstream offers these only as custom rules via `@eslint-react/kit`;
  no built-in equivalent.
- `react/no-unescaped-entities` — no @eslint-react equivalent. App JSX
  text is also policed by the vendored `react-native/no-raw-text`.
- `react/no-is-mounted`, `react/no-string-refs`,
  `react/require-render-return` — no equivalent; legacy
  class-component-era rules in a codebase with no class components.
- The prop-types family, the JSX formatting family (Prettier's job),
  and the remaining `off` class-component rules were not carried over;
  the @eslint-react rule set is enumerated in full instead.
  @eslint-react rules with no eslint-plugin-react counterpart are
  `off` pending individual evaluation — the same policy as section 12
  of the source config.

Also dropped: `settings: {react: {version: 'detect'}}` (@eslint-react
does not use it). One behavior note: the source's app section (5) ran
`react-hooks/exhaustive-deps` as `error` while the web section (8c)
used `warn`; the shared export follows section 5 (`error`) — web code
can override it locally, as Eciperay's adoption may.

## React Native: vendored rules

`eslint-plugin-react-native` 5.0.0 is the latest upstream release and
caps its peer range at `eslint@^9` — a second, hidden blocker for
ESLint 10 (Meta's official `@react-native/eslint-plugin` is not a
replacement; it ships only two unrelated rules). The seven rules are
therefore **vendored** in `src/react-native-plugin/`, ported from the
MIT-licensed upstream source (see `NOTICE`), with the rule-context
APIs removed in ESLint 9/10 adapted:

- `context.getSourceCode()` -> `context.sourceCode`
- `context.getFilename()` -> `context.filename`
- `context.getScope()` fallbacks -> `context.sourceCode.getScope(node)`

Upstream's legacy `environments.react-native` globals were not ported
(no consumer used them). Every vendored rule is exercised by unit
tests on ESLint 10 (bad fixture fires, good fixture passes), including
the two rules that are `off` by default (`sort-styles`,
`split-platform-components`).

## Custom rules

Hand-written rules live in this package:

- **`coverage-ignore/require-description`** (part of `base`, and
  also the standalone `coverageIgnore` export, source
  `src/coverage-ignore-plugin.ts`) — ported faithfully from Eciperay's
  `eslint-rules/coverage-ignore-require-description.ts`: any
  `istanbul ignore` / `c8 ignore` comment without a `-- reason` is an
  error. It is fully generic, so it applies globally with no `files`
  glob, exactly as Eciperay's section 10 did. It carries its original
  Eciperay unit tests, ported to this package's harness, plus
  Linter-API tests through `base`. The standalone export (issue #92)
  exists because Eciperay consumes the rule today as its own
  section 10 block rather than through `base`; it is the same config
  array at the same `error` severity, so Eciperay's follow-on can
  delete its local rule files and import it from here.
- **`max-comment-lines/max-comment-lines`** (part of `base`,
  source `src/max-comment-lines-plugin.ts`, at `warn`) — no
  comment block may span more than the configured maximum number
  of lines (10 by default, via the rule's `max` option): a block
  comment (including JSDoc) is measured by its source span, and a
  run of consecutive standalone line comments counts as one
  block, so splitting a long comment into `//` lines does not
  evade the cap (issue #84). Trailing comments (code before the
  `//` on the same line) neither start nor continue a run, and a
  blank line, a code line, or a block comment breaks one.
  Anything needing more than the cap belongs in markdown
  documentation, not in code. Per the severity policy the rule
  starts at `warn` and promotes to `error` on/after 2027-01-04.
- **`max-ternary-depth/max-ternary-depth`** (part of `base`,
  source `src/max-ternary-depth-plugin.ts`, at `warn`) —
  ternaries may nest no more than the configured maximum number
  of levels deep (2 by default, via the rule's `max` option): a
  ternary nested inside another ternary's consequent or
  alternate counts toward the depth, so an else-if style chain
  in the alternate counts — `a ? x : b ? y : c ? z : w` is
  depth 3 (issue #100). Anything deeper must be rewritten as a
  function with early returns or a switch block. Per the
  severity policy the rule starts at `warn` and promotes to
  `error` on/after 2027-01-04.
- **`max-lines-per-function/max-lines-per-function`** (part of
  `base`, source `src/max-lines-per-function-plugin.ts`, at
  `error`) — replaces the core `max-lines-per-function` rule
  (whose entry in `base` is now `off`, superseded) with identical
  limit and counting (max 30 lines, blank lines and comment-only
  lines skipped) for non-component functions, and exempts React
  components entirely: a component's length is driven by its JSX
  markup, not by logic complexity (issue #97). Component
  detection is the heuristic shared with `component-declaration`
  and `one-component-per-module` (`src/react-component-detection.ts`):
  a PascalCase function whose own body returns JSX, or a
  PascalCase declarator annotated `FC<...>` / `React.FC<...>`.
  Hooks and all other functions stay under the limit, including
  a long helper in the same file as a component, and the
  file-level `max-lines` (150) still applies to component files
  unchanged. The rule lands at `error` without a warn period
  because it strictly narrows the existing core `error` rule —
  it only removes findings, never adds them.
- **`test-colocation/exact-base-name`** (part of `base`, source
  `src/test-colocation-plugin.ts`, at `warn`) — enforces the test-file
  convention: a test file is colocated with the file it tests and
  shares its exact base name, case unchanged, with no underscores or
  hyphens added to split words. For `BananaMan.tsx` the sanctioned
  companions are `BananaMan.test.tsx`, `BananaMan.test.e2e.tsx`,
  `BananaMan.test.steps.md`, `BananaMan.stories.tsx`, and snapshot
  files under a colocated `__snapshots__/` directory whose names
  start with `BananaMan` (tool-appended suffixes are acceptable). The
  rule only flags orphan or misnamed companions — it never requires a
  source file to have a test — and files under a dedicated `test/`
  folder (shared test helpers) are exempt. Because `.test.steps.md`
  files and snapshot images are never linted, they are enforced from
  a linted source sibling.
- **`jsx-no-literals/no-literals`** (part of `react`, source
  `src/jsx-no-literals-plugin.ts`, at `warn`) — bans hard-coded
  user-facing string literals in JSX so copy flows through each
  app's i18n voice/catalog machinery (issue #42). It is a TypeScript
  port of upstream `react/jsx-no-literals` from eslint-plugin-react
  7.37.5 (see NOTICE) — upstream cannot be installed under ESLint 10
  and `@eslint-react` has no equivalent rule. The shipped
  configuration is `noStrings: true` with
  `restrictedAttributes: ['aria-label', 'alt', 'placeholder', 'title']`:
  string literals are flagged as JSX children (including `{'…'}` and
  template-literal children) and as values of those four user-facing
  props (including template-literal values), while literals in other
  attributes (`type="button"`, `href`, ids) pass, and literals with
  no letters or numbers (punctuation, symbols, whitespace) are
  allowed. Upstream option names are preserved (`noStrings`,
  `allowedStrings`, `ignoreProps`, `noAttributeStrings`,
  `restrictedAttributes`, `elementOverrides`), so consumers can tune
  the rule per element or allowlist specific strings. Per the
  severity policy the rule starts at `warn` and promotes to `error`
  on/after 2026-12-07. Consumption patterns: the design system
  composes `react` across `src/`; the apps compose `react` on their
  UI code. Storybook stories (`**/*.stories.*`) and test files
  (`**/*.test.*`) are exempt in this package (issue #117): they are
  development fixtures, not shipped UI, so consumers no longer need
  their own `ignores` carve-out for them.
- **`no-create-element/no-create-element`** (part of `react`,
  source `src/no-create-element-plugin.ts`, at `warn`) — component
  code must be written in JSX (Stephen's directive, 2026-12-04,
  reviewing design-system PR #1006; issue #75): building React
  elements with `React.createElement` / `createElement` calls is
  flagged, and so is invoking a component as a plain function
  instead of rendering it (the actual #1006 pattern:
  `RecipeRailSection(props)`,
  `variant === "guest" ? GuestLead(props) : SignedInLead(props)`).
  For `createElement`, only callees provably bound to React's
  `createElement` are flagged — member calls on a `react`
  default/namespace import, a `require('react')` binding, or the
  unbound global `React` (unless a local declaration or parameter
  shadows it), and bare calls to a named `createElement` import
  from `react`, including aliases and destructured requires.
  Other libraries' `createElement` factories, other objects'
  `createElement` methods (`document.createElement`), and other
  React members (`cloneElement`) are not flagged. For direct
  invocation, the line drawn is: an imported PascalCase binding
  (from any module other than `react`) called directly is
  treated as a component — a PascalCase import in this codebase's
  conventions is a component, and calling it bypasses React's
  rendering exactly like the JSX it replaces — while a local
  PascalCase binding is flagged only when it is a component per
  the shared detection in `src/react-component-detection.ts`
  (its own body returns JSX, it is annotated `FC<...>` /
  `React.FC<...>`, or it wraps such a function in
  `memo(...)` / `forwardRef(...)`), so local PascalCase
  factories and classes never flag, and neither do lowercase
  helpers or hooks (`useX`). Legitimate non-component uses
  (test utilities, render helpers that cannot be JSX) are
  exempted through the rule's options — `allowFiles` glob
  patterns and `allowFunctions` names — never hard-coded paths in
  this package; a consumer states its carve-out by overriding the
  rule entry in its own config. Per the severity policy the rule
  starts at `warn` and promotes to `error` on/after 2027-01-04.
- **`component-declaration/component-declaration`** (part of
  `react`, source `src/component-declaration-plugin.ts`, at `warn`)
  — React function components must be declared exactly as
  `export const Name: FC<NameProps> = ({...}) => {...}` (Stephen's
  directive, 2026-12-04, reviewing design-system PR #1006; issue
  #76): a `const` declaration, an arrow function, and an
  `FC<Props>` annotation. `function` declarations for components
  and untyped arrow components are flagged. A component is a
  PascalCase function whose own body returns JSX, or a declarator
  annotated `FC<...>` / `React.FC<...>` — PascalCase helpers that
  never return JSX and lowercase functions are left alone.
  Non-exported helper components are checked by default (a
  private helper is still a component); the rule's `onlyExported`
  option exempts them for consumers that want only their exported
  surface checked. Generic components are exempt entirely (a
  component with its own type parameters cannot be annotated
  `FC<Props>` without losing them), as are call-wrapped
  components (`memo(...)`, `forwardRef(...)`, HOC applications)
  and anonymous components. Per the severity policy the rule
  starts at `warn` and promotes to `error` on/after 2027-01-04.
- **`one-component-per-module/one-component-per-module`** (part of
  `react`, source `src/one-component-per-module-plugin.ts`, at
  `warn`) — a module exports at most one React component, and the
  module (file) is named after the component it exports:
  `GuestLead` lives in `GuestLead.tsx` (Stephen's directive,
  2026-12-04, reviewing design-system PR #1006; issue #77).
  Component detection is the heuristic shared with
  `component-declaration` (a PascalCase function whose own body
  returns JSX, or a declarator annotated `FC<...>`, plus class
  components and call-wrapped components like `memo(...)`).
  Only exported components count: non-exported helper components
  are fine, and re-exports define nothing, so barrel modules
  that only re-export pass. Barrel/index modules (`index.*`),
  test files (`*.test.*`, `*.spec.*`, `__tests__/`), and story
  files (`*.stories.*`) are exempt by default — each exemption
  is an option (`exemptIndexFiles`, `exemptTestFiles`,
  `exemptStoryFiles`) a consumer can turn off, and the
  file-name check can be turned off on its own with
  `checkFileName: false`. Modules exporting no component
  (utilities, hooks) are untouched, and anonymous
  default-exported components count toward the limit but skip
  the name check. Per the severity policy the rule starts at
  `warn` and promotes to `error` on/after 2027-01-04.
- **`no-margin-spacing/no-margin-spacing`** (standalone
  `noMarginSpacing` export, source
  `src/no-margin-spacing-plugin.ts`, at `warn`) — inter-item
  spacing belongs to the parent, never to margins on individual
  elements (design-system #209; promoted here by issue #90 from
  the design-system's local `eslintRules/noMarginSpacing.mjs`).
  Two checks: no Tamagui margin props on an element (the full
  margin family, logical props included, `$`-token values
  included), and no margin keys in a style object carried by a
  style-bearing attribute (the `style` prop, `$`-media/variant
  objects, the `*Style` family, and visible spreads into them).
  `marginTrim`, padding, gap, and positioning offsets are
  deliberately not flagged, and objects the rule cannot see into
  (opaque spreads, variables) stay out of sight. The export
  carries no `files:` globs — the consumer scopes it: the design
  system attaches it to `src/widgets/**/*.tsx` +
  `src/views/**/*.tsx` + `src/pages/**/*.tsx` at `error` in its
  own config, with story files turned off through its own off
  blocks. Per the severity policy the rule starts at `warn` and
  promotes to `error` on/after 2027-01-05.
- **`component-props-tsdoc/component-props-tsdoc`** (part of
  `react`, source `src/component-props-tsdoc-plugin.ts`, at
  `warn`) — every property declared in an exported React
  component's props type must carry a TSDoc block comment with a
  non-empty description (issue #95): an empty comment or a block
  containing only tags (such as `@deprecated`) does not satisfy
  it. Component detection is the heuristic shared with
  `component-declaration` (an exported PascalCase function whose
  own body returns JSX, a declarator annotated `FC<...>`, or a
  call-wrapped component). The props type resolves syntactically
  in the same file — a named type alias or interface, an inline
  object type, or an intersection of those, via an `FC<Props>`
  annotation or the component function's typed first parameter.
  Properties inherited through an interface `extends` clause or
  an intersection's named-type member are checked where they are
  declared, not re-flagged at every consumer, and an imported
  props type is left to its own module. Per the severity policy
  the rule starts at `warn` and promotes to `error` on/after
  2027-01-05.
- **`no-page-styling/no-page-styling`** (standalone `noPageStyling`
  export, source `src/no-page-styling-plugin.ts`, at `warn`) —
  scoped files must not apply styling directly (design-system #119,
  simplified shape per design-system #297; promoted here by issue
  #60 from the design-system's local
  `eslintRules/noPageStyling.mjs`). Exactly three checks: no imports
  from `tamagui` or any `@tamagui/*` package (static imports and
  dynamic `import()` with a statically known source — string
  literals and substitution-free template literals; dynamic sources
  the rule cannot classify are left alone), no `className`, and no
  inline `style` prop. Tamagui style props are deliberately NOT
  enumerated (design-system #297: the import ban and the DS
  component contract already close that case). The export carries
  no `files:` globs — the consumer scopes it: the design system
  attaches it to `src/pages/**/*.tsx` + `src/views/**/*.tsx` (stories exempted
  through its own off block), and the apps attach it to app source
  generally, with carve-outs for Tamagui provider/theme bootstrap in
  app entry points settled in their own adoption plans. Per the
  severity policy the rule starts at `warn` and promotes to `error`
  on/after 2026-12-21. Like the DS-local copy, it only fires on
  TS/TSX files in consumers that compose the restored `typescript`
  section (issue #67); under the legacy `typescriptPendingIgnores`
  block those files are not linted at all.

- **`no-source-reads-in-tests/no-source-reads-in-tests`** (part of
  `jest`, source `src/no-source-reads-in-tests-plugin.ts`, at
  `warn`) — test files must not read JS/TS source files
  (design-system #733/#772; promoted here by issue #59 from the
  design-system's local `eslintRules/noSourceReadsInTests.mjs`):
  a filesystem read (`readFileSync`, `readFile`, `existsSync`,
  `createReadStream`, `readdirSync`) whose target statically
  resolves to a source file or a `src/` source directory is
  flagged, including template/`join(...)` targets,
  enumerate-then-read patterns, and local read-helper call sites.
  Reads of data files (`.json`, `.md`, `.css`, `.html`,
  `package.json`), declaration files (`.d.ts`), and built `dist/`
  output are not flagged.

- **`no-classname-outside-components/no-classname-outside-components`**
  (standalone `noClassnameOutsideComponents` export, source
  `src/no-classname-outside-components-plugin.ts`, at `warn`) —
  scoped files must not set `className`: styling belongs inside
  reusable components, and code outside them composes those
  components instead of applying classes directly (promoted here
  by issue #93 from Eciperay's local
  `eslint-rules/no-classname-outside-components.ts`, section 10a
  of its eslint.config.ts). The local rule gated itself on the
  filename (app/web source only, `src/components` and test files
  exempt); that gating bakes in Eciperay's layout, so in the
  shared shape it moves to the consumer's config — Eciperay keeps
  its section 10a block shape, attaching its app/web TSX globs as
  `files:` and its components/test carve-outs as `ignores:`, and
  overrides the severity to `error` there, so its observable
  behavior is unchanged. (An earlier port of this rule was removed
  on 2026-10-24 in favor of a design-system home under
  design-system #119; issue #93 reverses that placement and makes
  this package the rule's home.) Per the severity policy the rule
  starts at `warn` and promotes to `error` on/after 2027-01-05.

## TypeScript: the restored section and the side-by-side setup

The `typescript` export is a real typescript-eslint config section —
parser plus the full `@typescript-eslint/*` rule set, ported from
section 2 of Eciperay's pre-extraction config with severities and
rationale comments preserved (reconciled against typescript-eslint
8.74: rules deprecated upstream are dropped per the check-rules
policy, and rules added since the port source carry explicit
entries). It is **no longer gated on typescript-eslint shipping
TypeScript 7 support** (issue #67, restored 2026-11-27).

Why it works today: typescript-eslint resolves the consumer's
`typescript` package, and under the side-by-side shape that package
is TypeScript 6 — `npm:@typescript/typescript6@^6.0.2`, which
satisfies typescript-eslint's `typescript <6.1.0` peer cap — while
compilation and typechecking run the TypeScript 7 compiler from the
`typescript7` alias by path. The parser building its programs with
the TS 6 API is the accepted trade-off of this shape (the same one
`reactPending` uses for the @eslint-react chain). Verified: clean
install with no peer warnings, type-aware rules
(`@typescript-eslint/no-floating-promises`,
`@typescript-eslint/require-await`) firing via `projectService`,
and the TS 7 compiler still used for typecheck — all proven by the
side-by-side consumer fixture in `test/ts7Consumer.test.ts`.

### Consumer setup (the adoption step)

Consumers adopting the restored section move to the side-by-side
shape — mirroring the reactPending side-by-side docs below:

```json
{
  "devDependencies": {
    "typescript": "npm:@typescript/typescript6@^6.0.2",
    "typescript7": "npm:typescript@^7.0.2"
  },
  "scripts": {
    "typecheck": "node ./node_modules/typescript7/bin/tsc --noEmit"
  }
}
```

Both packages expose a `tsc` bin, so the plain `tsc` on PATH is the
TypeScript 6 one; compilation and typechecking keep running on
TypeScript 7 by invoking the aliased package's compiler by path,
while ESLint (and the typescript-eslint API chain) resolves
TypeScript 6. Then compose the section and remove the interim
ignores:

```ts
import {typescript} from '@spudly/eslint-config';

export default [
  ...typescript, // replaces ...typescriptPendingIgnores
  // ...base, and the rest of the composition
];
```

The section sets `parserOptions: {projectService: true}` with no
baked-in `tsconfigRootDir` (this package carries no repo-layout
paths): the project service discovers each consumer's own tsconfig.
Consumers whose layout needs it override `tsconfigRootDir` in a
local block. The core rules in `base` section 1 that are noted as
"superseded by @typescript-eslint" were configured for this return
and stay as they are. A plain `typescript@^7` dependency (no alias)
can no longer install this package — typescript-eslint's peer cap
conflicts with it (npm ERESOLVE) — which is why the side-by-side
move is the flagged adoption step in the restoring release's
changeset.

`typescriptPendingIgnores` remains available on the same subpath
(named export, and from the package root) for any consumer not yet
on the side-by-side shape, clearly marked **legacy/interim**:
composing it means TS files are not linted at all. New consumers
should not adopt it.

## React: the @eslint-react interim state and the restore path

The `@eslint-react` rules get the same treatment as typescript-eslint
above (Stephen's decision, 2026-10-24). @eslint-react's plugin chain
cannot load under TypeScript 7 today:
`eslint-plugin-react-x` imports `ts-api-utils` at module top level,
and `ts-api-utils` reads `ts.TypeFlags` during initialization —
TypeScript 7's JS API exposes no `TypeFlags`, so the import throws
for every consumer on TS7 (all three repos). That is
[issue #8](https://github.com/spudly/eslint-config/issues/8); in
0.1.0 it made the whole `react` export — and the package root —
crash on load for TS7 consumers.

Until a compatible upstream release lands, the full @eslint-react
configuration is preserved verbatim (severities and rationale
comments intact) in the `reactPending` export, which ships
**subpath-only** (`@spudly/eslint-config/react-pending`) and is
deliberately not re-exported from the package root, so root imports
stay loadable under TS7. No consumer composes it yet. The `react`
export still ships the eslint-plugin-react-hooks rules; consumers
composing `react` lose the @eslint-react rules until restoration.
The `check-rules` audit covers the pending export exactly like a
composed one, so its rules stay current while they wait.

Restore condition: an `@eslint-react` / `eslint-plugin-react-x`
release whose `ts-api-utils` chain initializes under TypeScript 7.x.
It is proven by the TypeScript 7 consumer fixture
(`test/ts7Consumer.test.ts`), which installs the packed package
next to `typescript@^7` and asserts the composed exports load and
lint there — and whose pending tripwire goes red the day
`reactPending` itself loads. Restoration is then a composition
change: the pending block folds back into `react`, the subpath is
deleted, and the full React rule set returns in every consumer with
one package release. Restoration is tracked on issue #8 alongside
the typescript-eslint watch.

### TypeScript 7 consumers: the side-by-side setup (available now)

Consumers on TypeScript 7 do not have to wait for that restore to use
the `reactPending` rules. npm `overrides` cannot substitute a peer
dependency (verified empirically for issue #8: targeted and
multi-parent alias overrides both still dedupe the `typescript` peer
to the consumer's TS 7), but a top-level alias works — the consumer's
resolvable `typescript` is TypeScript 6 for the lint runtime, while
TypeScript 7 stays installed under its own alias for compilation:

```json
{
  "devDependencies": {
    "typescript": "npm:@typescript/typescript6@^6.0.2",
    "typescript7": "npm:typescript@^7.0.2"
  },
  "scripts": {
    "typecheck": "node ./node_modules/typescript7/bin/tsc --noEmit"
  }
}
```

Both packages expose a `tsc` bin, so the plain `tsc` on PATH is the
TypeScript 6 one; compilation and typechecking keep running on
TypeScript 7 by invoking the aliased package's compiler by path,
while ESLint (and the ts-api-utils / typescript-eslint API chain)
resolves TypeScript 6.
In this shape consumers may compose
`@spudly/eslint-config/react-pending` alongside `react`. The
side-by-side consumer fixture in `test/ts7Consumer.test.ts` proves
the shape: `reactPending` loads, its `@eslint-react/no-missing-key`
rule fires, and the aliased TypeScript 7 compiler still runs. When
the upstream restore condition above is met, consumers drop the
alias and return to a plain `typescript@^7` dependency.

## Known local-only pieces (not in this package)

These stay in Eciperay when it adopts the shared config:

- Section 1a: `no-console` allowances for named script/server-bootstrap
  files.
- Sections 9/9a: line-limit relaxations for TSX components and the
  `no-raw-text` allowance inside Eciperay's custom Text wrapper
  components.
- Section 8b: the `import-x/no-cycle` relaxation for the web/client
  packages (Vite workspace resolution) — directory-scoped, so it was
  never portable; it stays in Eciperay's config with its paths.
- The `node` export's paths: Eciperay attaches
  `packages/server/**` and `packages/mcp-server/**` itself (see
  Usage); the package ships the rules only.
- Nonstandard Jest setup filenames in section 7's explicit file list
  (e.g. `test/failOnConsoleError.cjs`), and the `src/test/` helper
  directory; the shared `jest` export covers the conventional
  patterns (`*.test.*`, `*.spec.*`, `jest.setup.*`, `jest.env.*`,
  `__tests__/`). Repos with extra setup files or helper directories
  add their own block reusing the `jest` rules under their paths.

One more consumer note for the `jest` export: eslint-plugin-jest
auto-detects the Jest version from the consuming repo's installed
`jest` package (as in Eciperay). A consumer without `jest` installed
must set `settings: {jest: {version: <major>}}` in a local block.

## Development

```sh
npm install
npm run build       # tsc -> dist/
npm test            # build + node --test (Linter-API tests for every export)
npm run typecheck
npm run lint          # dogfood: base over this repo's JS
npm run prettier:check
npm run check-rules   # config-currency audit (see below)
```

### Rule fixtures

Every rule this package enables has one markdown file under
`test/rules/<plugin>/<rule>.md` (core ESLint rules under
`test/rules/core/`). Each file is documentation and a behavior test
at the same time: it describes the rule, shows its configured entry,
and carries a Bad snippet that must trigger the rule and a Good
snippet that must not, both linted with the real ESLint class under
the composed export the file names in its Test setup section.
`test/ruleFixtures.test.ts` parses the files (parser:
`test/ruleDocs.ts`) and registers one test per rule; a coverage
test enumerates every enabled rule across all exports and fails if
any rule lacks a file — so enabling a new rule (for example via the
weekly `check-rules` flow) requires adding its fixture. A rule that
no snippet can trigger (it needs real files on disk, module
resolution, or globals the export does not declare) documents why in
a `## Not snippet-testable` section instead of Bad/Good, and the
harness reports it as a documented skip.

## Config currency: `check-rules`

The config's value depends on staying complete and current as ESLint
and its plugins evolve. `npm run check-rules` audits the built composed
config and exits non-zero when it finds drift, in three categories:

- **Deprecated** rules still configured — policy: they are _removed_
  from the config; no dead entries are kept.
- **Removed / unknown** rules still configured (the id no longer
  exists in the installed ESLint core or plugin) — policy: removed.
- **Missing** rules — available in the installed core or in a plugin
  this package composes, but with no explicit entry anywhere in the
  package — policy: every available rule gets an explicit entry, and
  anything set to `'off'` carries a comment explaining why.

The audit is implemented in `scripts/checkRules.ts` on ESLint 10's
own metadata (the composed config's registered plugins +
`builtinRules`). eslint-find-rules was the original candidate, but its
latest release (5.0.0) caps its peer range at ESLint ^9 and cannot run
under ESLint 10; the script's header documents the scope decisions
(the upstream-owned eslint-config-prettier block, @eslint-react's
`x-` alias names, plugin rules whose plugin is not installed, and
the pending `reactPending` export, which is audited like a composed
export so its rules cannot rot while they wait for TS7 support).

**Weekly process:** An AI agent runs `check-rules` once a week and raises a
normal PR for any findings — removals for deprecated/removed rules,
explicit entries (severity + reasoning stated per rule) for new rules.
A clean week produces no PR and no noise. The changes always land as
reviewed PRs, never as silent auto-edits.

Releases use Changesets, like `@spudly/ui`: add a changeset with your
PR (`npm run changeset`), and on merge to `main` the release workflow
opens a Version Packages PR and publishes to GitHub Packages. The
release workflow needs the repository setting **"Allow GitHub Actions
to create and approve pull requests"** enabled (Settings -> Actions ->
General), the same toggle the design-system repo uses.

## Rule severity policy

Every rule in this config is severity `'error'` by default
(Stephen, 2026-11-03, issue #27).

The one exception: a **newly enabled rule starts at `'warn'`**,
because the consumer repos (Eciperay, Memorize, and the design
system) have not yet fixed the violations it flags. After a rule
has been a warning for **one month**, it is **promoted to
`'error'`** — a month gives consumers time to upgrade and fix.

How additions and promotions work:

- When a PR enables a new rule at `'warn'` (for example via the
  `check-rules` currency flow), the PR records the date the rule
  entered at `'warn'`: a `warn since <date>` comment at the rule's
  entry in `src/` and a row in the audit table below, whose
  promotion date is one month after that date. A direct
  same-semantics replacement of a removed rule is not a new rule:
  it keeps the replaced rule's severity.
- A monthly scheduled task (the 1st of the month) promotes every
  rule whose promotion date has passed, via a normal PR with a
  changeset. The same monthly run also runs `check-rules` and
  ships any currency changes it calls for as their own separate
  PR (for issue #2), so currency and promotion merge
  independently.
- Rules held in pending exports that consumers do not actually
  receive at `'warn'` severity (for example the TypeScript 7
  pending sets) do not count as warnings under this policy.

### Current `'warn'` audit (2026-12-01)

Every rule currently shipped at `'warn'` in a composed export,
with the date it was set to `'warn'` in this repo. The six rules
that entered in the initial package PR #1 (commit `eb38f08`,
2026-10-24) — `max-lines-per-function`, `dot-notation` (JS
files) and `no-empty-function` (JS files) in `base`, plus
`jest/expect-expect`, `jest/no-commented-out-tests` and
`jest/no-disabled-tests` in `jest` — passed their 2026-11-24
promotion date and were **promoted to `'error'` on 2026-12-01**
by the monthly promotion run. The rules still at `'warn'`:

| Rule                                                              | Export                         | Warn since | Promote on/after |
| ----------------------------------------------------------------- | ------------------------------ | ---------- | ---------------- |
| `test-colocation/exact-base-name`                                 | `base`                         | 2026-11-07 | 2026-12-07       |
| `jsx-no-literals/no-literals`                                     | `react`                        | 2026-11-07 | 2026-12-07       |
| `no-margin-spacing/no-margin-spacing`                             | `noMarginSpacing`              | 2026-12-05 | 2027-01-05       |
| `no-page-styling/no-page-styling`                                 | `noPageStyling`                | 2026-11-21 | 2026-12-21       |
| `no-direct-stacks/no-direct-stacks`                               | `noDirectStacks`               | 2026-12-05 | 2027-01-05       |
| `test-colocation/exact-base-name`                                 | `base`                         | 2026-11-07 | 2026-12-07       |
| `jsx-no-literals/no-literals`                                     | `react`                        | 2026-11-07 | 2026-12-07       |
| `no-page-styling/no-page-styling`                                 | `noPageStyling`                | 2026-11-21 | 2026-12-21       |
| `no-create-element/no-create-element`                             | `react`                        | 2026-12-04 | 2027-01-04       |
| `component-declaration/component-declaration`                     | `react`                        | 2026-12-04 | 2027-01-04       |
| `one-component-per-module/one-component-per-module`               | `react`                        | 2026-12-04 | 2027-01-04       |
| `new-cap`                                                         | `base`                         | 2026-12-04 | 2027-01-04       |
| `max-comment-lines/max-comment-lines`                             | `base`                         | 2026-12-04 | 2027-01-04       |
| `no-source-reads-in-tests/no-source-reads-in-tests`               | `jest`                         | 2026-11-23 | 2026-12-23       |
| `no-source-reads-in-tests/no-source-reads-in-tests`               | `jest`                         | 2026-11-23 | 2026-12-23       |
| `no-create-element/no-create-element`                             | `react`                        | 2026-12-04 | 2027-01-04       |
| `component-declaration/component-declaration`                     | `react`                        | 2026-12-04 | 2027-01-04       |
| `one-component-per-module/one-component-per-module`               | `react`                        | 2026-12-04 | 2027-01-04       |
| `new-cap`                                                         | `base`                         | 2026-12-04 | 2027-01-04       |
| `max-comment-lines/max-comment-lines`                             | `base`                         | 2026-12-04 | 2027-01-04       |
| `no-void`                                                         | `base`                         | 2026-12-05 | 2027-01-04       |
| `@typescript-eslint/no-floating-promises`                         | `typescript`                   | 2026-12-05 | 2027-01-04       |
| `max-ternary-depth/max-ternary-depth`                             | `base`                         | 2026-12-05 | 2027-01-04       |
| `no-classname-outside-components/no-classname-outside-components` | `noClassnameOutsideComponents` | 2026-12-05 | 2027-01-05       |
| `component-props-tsdoc/component-props-tsdoc`                     | `react`                        | 2026-12-05 | 2027-01-05       |

The `reactPending` export and `typescriptPendingIgnores` were
checked as part of this audit: neither ships any rule at `'warn'`
severity, so neither contributes an entry to the table. (The
restored `typescript` export, issue #67, ships `'warn'` entries
ported verbatim from Eciperay's section 2 — those are the source
config's severities, not new-rule warnings under this policy.)
