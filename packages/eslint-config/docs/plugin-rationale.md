# Plugin rationale

Long-form rationale for the hand-written plugins in `src/`, moved out
of source comments so comment blocks in code stay within the
`max-comment-lines` cap. Source files keep a short summary and point
here.

## `no-source-reads-in-tests`

Tests that read a source file and pin exact source strings protect
spelling, not behavior: a refactor that preserves behavior still
fails them, and the pins distort implementations. Behavioral
contracts belong in behavioral or prop-capture mock tests; this rule
is the guard that stops new source scans from being written.

In a file the config scopes it to (test files), the rule flags a
filesystem read — `readFileSync`, `readFile`, `existsSync`,
`createReadStream`, or a directory enumeration via `readdirSync` —
whose target statically resolves to a JS/TS source file or a source
directory:

1. Any string fragment of the target path ends in a source extension
   (.ts/.tsx/.js/.jsx/.mts/.cts/.mjs/.cjs), including template
   fragments like `${name}.tsx` and `join(...)` segment lists —
   unless the target is a declaration file (.d.ts) or lives under a
   `dist/` directory: built-output checks are legitimate.
2. The target is built from a variable assigned the result of
   `readdirSync` over a source directory (the enumerate-then-read
   pattern), or is itself a `readdirSync` over a directory under
   `src/`.

Reads of data files (.json, .md, .css, .html, package.json) and dist
output are not flagged. Report messages are worded repo-neutrally
and carry no repo layout, because this package bakes in no repo's
layout; the messageIds and the static path analysis are exact. The
rule is folded into the shared `jest` export, scoped to test files
at 'warn'.

## `one-component-per-module`

Each module should export only one React component, and the
component should have the same name as the module: `GuestLead` must
live in `GuestLead.tsx` (extension and directory ignored,
case-sensitive). A module exporting more than one component is
reported on each exported component after the first; a single
exported component whose name does not match the file base name is
reported as a mismatch.

Detection has no type information, so it is the documented heuristic
shared with `component-declaration` (see
`src/react-component-detection.ts`): a PascalCase function, arrow,
or function expression whose own body returns JSX, or a PascalCase
declarator annotated `FC<...>` / `React.FC<...>`, that is exported —
inline, through a specifier list, or as a default export; a
PascalCase class extending `Component` / `PureComponent` that is
exported the same way; or a PascalCase declarator whose initializer
wraps a JSX-returning function in a call (`memo(...)`,
`forwardRef(...)`, an HOC application).

Scope decisions:

- Only exported components count. Non-exported helper components in
  the same module are fine — the directive is about the module's
  exported surface.
- Re-exports do not count: a specifier with a source
  (`export {Foo} from './Foo'`) or `export * from …` defines nothing
  in this module, so a barrel that only re-exports any number of
  components passes.
- Barrel / index modules are exempt by default: a file whose base
  name is `index` cannot be named after a component, so both checks
  are skipped for it (option `exemptIndexFiles: false` turns this
  off).
- Test files are exempt by default (`*.test.*`, `*.spec.*`, anything
  under `__tests__/`), because fixtures routinely define several
  throwaway components. Option `exemptTestFiles: false` turns this
  off.
- Story files are exempt by default (`*.stories.*`), because they
  export a meta object plus many stories and routinely define local
  demo components. Option `exemptStoryFiles: false` turns this off.
- Modules that export no component (utilities, hooks, constants) are
  untouched: there is no component to name the file after. Hooks
  (`useX`) are not components.
- Anonymous default-exported components count toward the
  one-component limit, but the file-name check is skipped for them:
  there is no name to compare.
- The file-name check is skipped when no real file name is available
  (stdin / `<input>` / `<text>`), and can be turned off entirely with
  `checkFileName: false`.
- When a module exports several components, the file-name check
  applies to the first exported component only — the extra
  components are already reported as multiples.

The rule is folded into the shared `react` export at 'warn'.

## `test-colocation`

A test file is colocated with the file it tests and shares its exact
base name, case unchanged, with no underscores or hyphens added to
re-split words. For a module `BananaMan.tsx`, the sanctioned
companions are `BananaMan.test.tsx` (unit tests),
`BananaMan.test.e2e.tsx` (e2e tests), `BananaMan.test.steps.md`
(manual test steps), `BananaMan.stories.tsx` (stories count as test
files), and snapshot files under `__snapshots__/` whose names start
with `BananaMan` (tool-appended suffixes such as `-chromium` are
acceptable).

The rule only flags orphan or misnamed companions; it never
requires a source file to have a test. Files under a dedicated
`test/` directory are exempt: shared test helpers live there by
design and are not colocated tests. Non-test fixture files under
`__tests__/` are untouched; a `.test.*` file inside `__tests__/` is
not colocated and is flagged.

`.test.steps.md` files and snapshot images are never linted, so no
rule running on them could ever fire: they are enforced from a
linted source sibling, which scans its own directory (and a sibling
`__snapshots__/` directory) and reports companions whose base name
matches no sibling source file. One deterministic reporter per
directory — the alphabetically first source file — reports an orphan
companion once, not once per source file in the directory. Only path
segments below the ESLint working directory count for the `test/`
exemption: a checkout that happens to sit under a parent directory
named `test` must not disable the rule.

The config wrapper is folded into the `base` export at 'warn'.

## `max-comment-lines`

Long comment blocks belong in markdown documentation, not in code,
so no comment block may span more than `max` lines (default 10). A
block comment is measured by its source span; a run of consecutive
standalone line comments counts as one block, so splitting a long
comment into `//` lines does not evade the cap. A trailing comment
shares its line with code, so it neither starts nor continues a run:
only standalone line comments (nothing but whitespace before them)
count toward a run.

The config wrapper is folded into the `base` export at 'warn' with
`{max: 10}`.

## `component-declaration`

React function components are declared in exactly one form:

```tsx
export const GuestLead: FC<GuestLeadProps> = ({...}) => {...};
```

— a `const` declaration, an arrow function, and an `FC<Props>`
annotation. No `function` declarations for components, and no
untyped arrow components. A single checkable form is what makes the
declaration style enforceable at all.

Detection has no type information, so it is a documented heuristic:
a PascalCase-named function — declaration, function expression, or
arrow — whose own body returns JSX, without crossing a nested
function boundary. A PascalCase declarator annotated `FC<...>` /
`React.FC<...>` is a component by declaration, whatever its
initializer's body looks like. PascalCase helpers that never return
JSX (factories, formatters) are not components and are left alone,
as are lowercase functions.

The rule flags `function` declarations / function expressions for
components, arrow components with no type annotation at all, and
arrow components annotated with something other than `FC` /
`React.FC`.

Scope decisions:

- Non-exported helper components are checked by default: a private
  helper component is still a component, and the form applies to
  it. A consumer that wants only its exported surface checked sets
  the `onlyExported` option.
- Generic components are exempt entirely: a component with its own
  type parameters cannot be annotated `FC<Props>` without losing
  its type parameter — `FC` has no slot for the component's own
  generics — so generic components are out of scope, whatever
  declaration form they use.
- Call-wrapped components are exempt: a declarator whose
  initializer is a call expression (`memo(...)`, `forwardRef(...)`,
  an HOC application) is not a plain arrow declaration, and wrapping
  changes what an `FC` annotation would mean.
- Anonymous components (a default-exported arrow with no name)
  cannot carry the named `const` form and are exempt.
- Class components are out of scope.

The rule is folded into the shared `react` export at 'warn'.

## `no-page-styling`

Only reusable components may use Tamagui components or style props;
app and page code composes reusable pages/widgets and passes
data/callbacks only. The rule enforces exactly three things for any
file the consumer's config scopes it to:

1. No direct Tamagui imports: the file must not import from
   `tamagui` or any `@tamagui/*` package. Tamagui elements and
   layout primitives live inside reusable components; scoped files
   compose those components.
2. No `className` on any element.
3. No inline `style` prop on any element.

Styling lives in reusable components, driven by semantic props:
`<Alert intent="error">`, never `<div style={{ color: "red" }}>`.

An earlier shape also enumerated Tamagui's style props and banned
them on every element; that part was superseded (Tamagui elements
are already import-banned in scoped files, DOM elements do not
accept Tamagui style props, and reusable components are
contractually barred from accepting styling props), so the
enumeration is not reintroduced here. Report messages are worded
repo-neutrally ("a reusable component") instead of naming any repo's
directory — this package bakes in no repo's layout. The messageIds
and the import-source handling are exact.

The config wrapper is a standalone export, not folded into `react`:
this rule must apply only where a consumer scopes it, never across
every React file. It deliberately carries no `files:` globs, because
the shared config must not bake in any repo's directory layout;
consumers attach their own paths when spreading it, scoping it to
their page/view or app-source globs with their own carve-outs for
provider/theme bootstrap in app entry points. Severity: 'warn'.
