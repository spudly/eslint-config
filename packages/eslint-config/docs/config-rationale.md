# Config rationale

Long-form rationale for `@spudly/eslint-config`. Code comments are capped
at 10 lines, so explanations that need more room live here; the comments in
`src/` point to the relevant section.

## Base composition

`base` is everything every consuming repo shares, in one array: the core
ESLint rule set, the JS-file re-enables, import-x, unicorn, the CommonJS
config-file overrides, the eslint-comments discipline rules, the
coverage-ignore discipline rule, and eslint-config-prettier (last, so it
can disable formatting conflicts).

The core rules were ported from Eciperay's pre-extraction flat config, with
every rule explicitly configured and its rationale recorded inline.

The import-x, unicorn, CommonJS-overrides, and coverage-ignore pieces used
to be separate exports; they fold into `base` so consumers compose a
handful of exports, not a dozen. Rule groups that need directory scoping
(the `node` server rules) deliberately stay out of `base`: this package
carries no repo-layout `files:` globs, so scoped groups remain their own
exports and each consuming repo attaches its own paths.

`base` intentionally does not include the TypeScript section: consumers
compose `typescript` from `@spudly/eslint-config/typescript` themselves
(restored under the side-by-side TS6/TS7 shape, issue #67). The legacy
`typescriptPendingIgnores` export remains on that subpath for consumers
not yet on the side-by-side shape.

Test files are exempt from the line-count rules (issue #29): line limits
on tests push splits that add friction without protecting production
code — tests should be as long as the behavior they cover needs. The
exemption uses exactly the test-file patterns the `jest` export uses for
its overrides (test/spec suffixes, the jest setup/env filenames, and
`__tests__/`); non-test files keep the core limits unchanged. Because it
is a scoping change to existing rules rather than a new rule enable, the
issue #27 severity policy's warn-in period does not apply to it.

CommonJS overrides exist because Metro, Babel, and Jest config files use
CommonJS (`require` / `module.exports`), and the JS block re-enables
`no-undef` for `.js`/`.cjs`/`.mjs`; Node globals cover `require`,
`module`, and `process` there. The overrides must come after the import-x
and unicorn sections inside the base array, which is why `base` is
composed from section arrays rather than being a single literal.

## TypeScript (side-by-side TS6/TS7)

The `typescript` export is the real typescript-eslint section, restored
under the side-by-side TypeScript 6 / TypeScript 7 shape (issue #67).

History: typescript-eslint was uninstalled pending TypeScript 7 support
and the subpath shipped only `typescriptPendingIgnores`. That wait was
unnecessary: typescript-eslint resolves the consumer's `typescript`
package, and under the side-by-side shape that package is TypeScript 6
(aliased to `@typescript/typescript6`, which satisfies typescript-eslint's
`typescript <6.1.0` peer cap), while compilation/typecheck runs the
TypeScript 7 compiler from the `typescript7` alias by path. This was
verified empirically (2026-11-27): clean install, and type-aware rules
fire via `projectService`. The parser building its programs with the TS 6
API is the accepted trade-off of the side-by-side shape (same shape as
reactPending, issue #8). See the README's TypeScript section for the
consumer setup.

The rule set is ported from section 2 of Eciperay's pre-extraction config
— all rules explicitly configured, severities and rationale comments
preserved. Two reconciliations against the installed typescript-eslint
8.74.0, per this package's check-rules policy (deprecated rules are
removed, every available rule gets an explicit entry):

- Nine rules deprecated in 8.74.0 are dropped: no-empty-interface
  (superseded by no-empty-object-type), no-loss-of-precision, no-loop-func
  and no-restricted-imports (superseded by the core rules of the same name
  in `base`), no-type-alias (superseded by consistent-type-definitions),
  no-var-requires (superseded by no-require-imports),
  prefer-ts-expect-error (superseded by ban-ts-comment),
  sort-type-constituents (no successor in this package), and typedef
  (upstream: no longer recommended).
- Three rules new since the port source are added at 'error' with the
  no-unsafe family they belong to: no-generated-empty-object-type,
  no-unsafe-class-instance-assignment, no-unsafe-enum-assignment.

Parser options: `projectService: true` with no baked-in
`tsconfigRootDir` — this package carries no repo-layout paths, so the
project service discovers each consumer's own tsconfig; consumers whose
layout needs it override `tsconfigRootDir` in a local block.

`typescriptPendingIgnores` is legacy/interim, kept only for consumers not
yet on the side-by-side shape: composing it means `.ts`/`.tsx` files are
not linted at all. New consumers should not adopt it.

## Export surface (index)

The export list is deliberately small: `base` already contains the core
rules, import-x, unicorn, the CommonJS overrides, the eslint-comments
discipline, and the coverage-ignore rule. The remaining exports are the
groups a repo opts into — or that need directory scoping, which this
package does not bake in: scoped groups carry rules only, and each repo
attaches its own `files:` globs. Composition order and a worked example
are in the README and in the header comment's short form in `src/index.ts`.

One more export exists only as a subpath and is deliberately not
re-exported from the root: `reactPending`
(`import reactPending from '@spudly/eslint-config/react-pending'`) — the
@eslint-react rule blocks, held pending TypeScript 7 support in
@eslint-react's plugin chain (issue #8). Re-exporting it from the root
would crash every root import under TS7, so nothing composes it yet; when
upstream is TS7-compatible it folds back into `react` and the subpath
disappears.

## check-rules audit

`scripts/checkRules.ts` is the config-currency audit (issue #2): this
config stays complete and current as ESLint and its plugins evolve. Every
rule available in the installed ESLint core and in every plugin this
package composes gets an explicit entry somewhere in the package;
deprecated/removed entries do not linger.

The issue names eslint-find-rules as the intended engine, but
eslint-find-rules 5.0.0 (latest, Jan 2025) declares peer
`eslint: ^8.57.1 || ^9.18.0` — it cannot run under this repo's ESLint 10.
Per the issue's own allowance ("or an equivalent tool if research shows a
better fit for flat config / ESLint 10"), the script is that equivalent:
it enumerates the rules of the built composed config directly from ESLint
10's own metadata — available core rules and deprecation flags from
`builtinRules` in `eslint/use-at-your-own-risk`; available plugin rules
from the plugin objects the config itself registers in its flat-config
blocks (so the audit always matches the exact plugin versions the config
composes); configured rules are the union of `rules` across every export.

Report categories (exit 1 when any is non-empty):

1. DEPRECATED — configured rules whose installed version marks them
   deprecated. Policy: remove them from the config.
2. REMOVED / UNKNOWN — configured rules that no longer exist in core or
   in any registered plugin. Policy: remove them.
3. MISSING — available rules (core or registered plugin) with no explicit
   entry anywhere in the package. Policy: add an explicit entry; 'off' is
   allowed only with a rationale comment.

Scope notes:

- A rule id whose plugin prefix is never registered by any export cannot
  be verified and is skipped in categories 1–2. The composed config
  carries such ids only as defensive 'off' entries for uninstalled
  plugins.
- The eslint-config-prettier block inside `base` is upstream-owned: its
  entire purpose is switching stylistic rules off (358 entries, including
  deprecated ones), so it is excluded from the Deprecated and Unknown
  categories by object identity — auditing upstream's block is upstream's
  job. Its core-rule ids that still exist (curly, no-unexpected-multiline,
  the stylistic set) do count as decided for the Missing category, since
  they ship in `base`.
- "Missing" is judged against the union of all exports, because the
  package is composable: a jest rule is decided in the jest export, not in
  base. What matters is that every available rule is decided somewhere in
  the package.
- The pending export (`reactPending`, subpath-only — issue #8) is audited
  exactly like a composed export: the plugin it registers counts as
  registered and its entries as configured/decided. Holding the
  @eslint-react rules out of `react` pending TypeScript 7 support must not
  let them silently rot — the audit keeps them current, so restoration is
  a composition change against an already-current rule set, never a
  catch-up rewrite. (The audit runs on this package's own toolchain, where
  the pending export loads; the TS7 load failure is the consumer fixture's
  job — `test/ts7Consumer.test.ts`.)
- Deprecated rules are never "missing": the policy for a deprecated rule
  is removal, not a fresh explicit entry.
- Some plugins register one rule object under several names
  (@eslint-react v5 registers every rule under both its plain name and an
  `x-` prefixed alias — the identical object). A rule counts as decided
  when any of its registered names is configured; the report names the
  plain (non-alias) name.

Run `npm run build` first (the `check-rules` npm script does).

## Test-runner scripts

The `runTests` scripts are the `npm test` entry points. Local runs pass
`--test-concurrency=2` because the node `--test` default (one test-file
process per available core) oversubscribes constrained environments — a
small VM ends up slower and flakier than a capped run. CI runners have
real cores to spare, so when the `CI` environment variable is set the
flag is omitted and CI keeps its default parallelism. tsx is invoked as
its JavaScript entry point under the current node, which sidesteps the
`node_modules/.bin` shim on every platform; test-file selection (top
level of `test/`, sorted) is reproduced with readdir so it is identical
on every platform, and exit codes propagate.

For `@spudly/eslint-config` specifically, tests import the built package
from `dist/`, so `npm run build` is part of the test run; the tests
themselves are never precompiled — tsx runs them from `test/*.test.ts`
source. On Windows, `npm` is a `.cmd` shim that a shell-free spawnSync
cannot execute, so the build step goes through the shell on win32 (its
arguments are fixed literals).

For `@spudly/commitlint-config` and `@spudly/tooling` there is no build
step for the tests: the packages are TypeScript source and tsx runs the
tests straight from `test/*.test.ts` (the commitlint config itself ships
as `index.ts`, loaded by commitlint through jiti; tooling's published
package is tsc-built via prepack, so only its tests run from source).

## Scoped groups (jest, node)

The `jest` and `node` exports were ported from Eciperay's config sections
7 and 6 respectively, plus the entries added by the Oct 2026 plugin bumps
(disabled pending individual evaluation, which preserves prior lint
behavior exactly).

`jest` scoping uses only Jest-ecosystem naming conventions — test/spec
suffixes, `jest.setup`/`jest.env`/`jest.setupEnv` filenames, and
`__tests__/` (part of Jest's default testMatch). This package carries no
repo-layout globs, so a repo whose test helpers live in a named directory
attaches its own block with the same rules (or reuses this export's
blocks with their paths mapped on).

`node` deliberately carries no `files:` globs at all: spreading it bare
would apply the server rules everywhere — including its core-rule
overrides (max-lines 220, classes allowed for Error subclasses) — so
consumers always attach their own paths, e.g. mapping each block to
`files: ['packages/server/**', 'packages/mcp-server/**']`.

## import-x and coverage-ignore

`import-x` was ported from Eciperay's config section 3. Eciperay's
section 8b relaxation (`import-x/no-cycle` off for its web/client
packages) is not ported: it is scoped to one repo's directory layout, and
this package carries no repo-layout `files:` globs. That override belongs
in Eciperay's own config.

`coverage-ignore` requires every `istanbul ignore` / `c8 ignore` comment
to include a `-- reason`, so a coverage suppression is always
self-documenting (the same spirit as the eslint-comments discipline in
`base`). Ported from Eciperay's local custom rule at Stephen's direction
(2026-10-24). It applies globally with no `files` glob, exactly as in
Eciperay, and is folded into the `base` export — and also a standalone
export (issue #92): Eciperay consumes this rule today as its own
standalone section 10 block rather than through `base`, so the
standalone export is what lets it delete its local
`eslint-rules/coverage-ignore-require-description.*` files and consume
the rule from this package directly. Severity: 'error', as it has
shipped in `base` since the original port and as Eciperay's section 10
sets it — this is not a newly enabled rule, so the issue #27
start-at-'warn' policy does not apply to it.

## Commitlint and tooling

`@spudly/commitlint-config` is exactly `@commitlint/config-conventional`:
the conventional type enum, type/scope/subject case and emptiness rules,
and the 100-character header limit all come from upstream, so every repo
enforces the same commit-message contract. Repo-specific rules stay in
each consumer (per the #49 epic): a repo that requires a scope, or
restricts scopes to its own list, layers those rules on top of this base
in its own commitlint config. Nothing repo-specific belongs in the base.

The `spudly-tooling` CLI commands are documented in the header comment of
`packages/tooling/cli.ts` in short form; the contract is: `affected-tests`
prints the colocated test files affected by the changed files for the
consumer's own test runner, `actionlint` runs the standard actionlint
invocation over workflow files (warning and succeeding when the optional
binary is missing, so a hook never blocks on it), and `check-drift`
verifies a repo carries the common check contract, exiting 1 with the
named missing pieces when it does not.
