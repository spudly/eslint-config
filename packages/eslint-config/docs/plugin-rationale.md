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

## `require-colocated-files`

Every non-test module must have a colocated unit test, and every
React component module must additionally have a colocated Storybook
story (issue #144; Stephen's directive, 2026-12-12). This shared
rule replaces the per-repo CI inventory checks (design-system
#1032 and its siblings): every repo inherits the enforcement by
version bump, and gaps surface in the editor at edit time instead
of as a CI inventory failure.

For each linted source file, the rule checks the filesystem for
the expected siblings and reports on the module when one is
missing: `<name>.test.<ext>` for the test (the established
`.test.e2e.<ext>` and `.spec.<ext>` conventions also count) and,
for component modules only, `<name>.stories.<ext>` for the story.

Exempt by design, mirroring the #1032 inventory rules:

- test files, story files, and other non-source fixtures
  themselves, plus declaration files and files under a dedicated
  `test/` directory;
- pure type-only modules (every statement is a type import,
  export, alias, or interface) and pure re-export modules (every
  statement only forwards another module's exports);
- platform-specific modules follow the #1032 native rule: a
  `Foo.native.tsx` (likewise `.ios.` / `.android.` / `.web.`)
  shares the base module's siblings — `Foo.test.tsx` covers it,
  and so does its own `Foo.native.test.tsx` — so a native test is
  expected only where the inventory required one for the base
  module, never as a second, platform-only test on top of it.

Component detection is single-file: the shared component
heuristic (a PascalCase function whose own body returns JSX, or
a PascalCase declarator annotated `FC<...>` / `React.FC<...>`,
in `src/react-component-detection.ts`), plus an anonymous
default-exported function returning JSX.

Options: `tests` (default on) and `stories` (default on for
component modules) toggles, so a host can adopt one half first,
and `ignore`, an array of path globs holding the adopting repo's
current gap list — gaps are per-repo by definition, burning the
list down is the tranche work, and an empty list is the finished
state.

The config wrapper is folded into the `base` export at 'warn'
(issue #27 severity policy; promote on/after 2027-01-12).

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

## `component-props-tsdoc`

Every property of an exported React component's props type must
carry a TSDoc block comment with a non-empty description, so the
design system's component API surface is documented where it is
declared (issue #95).

What counts as an EXPORTED component (syntactic detection shared
with `component-declaration`, see `src/react-component-detection.ts`):
an exported PascalCase function / arrow / function expression whose
own body returns JSX, an exported PascalCase declarator annotated
`FC<...>` / `React.FC<...>`, or an exported PascalCase declarator
wrapping such a function in a call (`memo(...)`, `forwardRef(...)`).
Export is inline or through a specifier list (`export {Name}`).

The props type is resolved syntactically, in the component's own
file only:

- an `FC<Props>` annotation's type argument;
- otherwise the component function's first parameter's type
  annotation (the parameter may be destructured).

The resolved type may be a named type alias or interface declared
in the same file, an inline object type, or an intersection of
those. Every `TSPropertySignature` declared directly in it is
checked. Documented scope decisions:

- INHERITED PROPERTIES are not re-flagged: members arriving
  through an interface `extends` clause or an intersection's
  named-type member are checked where they are declared (in
  their own file, against their own component), never at each
  consumer. An imported props type is likewise left to its
  own module — the rule has no type information and does not
  follow imports.
- A TSDoc comment is a `/** ... */` block comment directly
  preceding the property. Its description is the text before
  the first block tag (`@...`): an empty comment, or one whose
  content is only tags, does not satisfy the rule.
- Index signatures and method signatures are not props in the
  documented sense and are skipped; generic components are
  still checked when their props type resolves syntactically
  (unlike `component-declaration`, nothing here depends on
  the `FC` form expressing the component's own generics).

The rule is folded into the shared `react` export at 'warn'
(issue #27 severity policy: promote on/after 2027-01-05). It is
not a standalone export, per the small export surface Stephen
directed on 2026-10-24.

## `no-classname-outside-components`

A TypeScript port of Eciperay's local rule
(`eslint-rules/no-classname-outside-components.ts` in
spudly/eciperay, section 10a of its eslint.config.ts), promoted
into this shared package by issue #93 so Eciperay (and any other
consumer) sources it from here instead of a repo-local copy.

Semantics are Eciperay's, unchanged: a `className` JSX attribute
in a scoped file is reported — styling belongs inside reusable
components, and code outside them composes those components
instead of applying classes directly.

The one deliberate adaptation in the port: the Eciperay rule
gated itself on the filename (only `packages/app` /
`packages/web` source, never `src/components/`, never
`*.test.tsx`). That gating bakes Eciperay's directory layout
into the rule, which this package must not do (Stephen,
2026-10-24), so it moves to the consumer's config: Eciperay
keeps its section 10a block shape — its app/web TSX `files:`
globs, its components and test-file `ignores:` — and overrides
the severity to `error` there, exactly as before. Scoped this
way, the rule's observable behavior in Eciperay is identical.

The message is worded repo-neutrally for the same reason: it
says "reusable components" instead of naming Eciperay's
`src/components/` directory. The messageId and the detection
(any JSX attribute named `className`, reported at the
attribute's location) are carried over exactly.

The config wrapper is a standalone export (following the
`noPageStyling` precedent) — NOT folded into `react`: this rule
must apply only where a consumer scopes it, never across every
React file. It deliberately carries NO `files:` globs, so
consumers attach their own paths when spreading it. Severity:
'warn' (issue #27 severity policy; promote on/after 2027-01-05).
Consumers already enforcing the rule at 'error', like Eciperay,
override the severity in their own config when adopting.

The ported test suite is likewise adapted: the Eciperay suite
drove the rule object directly with hand-built filenames because
the local rule gated itself on the filename; here the tests run
through ESLint's Linter, and the gating cases are covered by the
Eciperay-shaped consumption cases at the bottom of
`test/noClassnameOutsideComponents.test.ts`.

## `no-direct-stacks`

A TypeScript port of the design-system's local
`design-system/no-direct-stacks` rule (`eslintRules/noDirectStacks.mjs`
in spudly/design-system), promoted into this shared package by
issue #89 so the design system, Eciperay, and Memorize can all
consume it instead of the rule living DS-locally. Provenance:
design-system #746, whose consolidation rebuilt every layout
surface on three primitives — Row, Col, and Spacer — whose prop
subsets carry the DS spacing scale and alignment vocabulary.

Semantics are the DS rule's, unchanged: in the files the
consumer's config scopes it to, the rule reports:

- A JSX element named XStack or YStack, including the member
  form (`<Tamagui.XStack>`).
- A styled() call deriving from one: `styled(XStack, {...})`,
  `styled(YStack, {...})`.

Deliberately NOT reported (the DS rule's documented sight
limits): type-only derivations such as
`GetProps<typeof YStack>` (the rule inspects JSX and styled()
calls, not imports or type positions); aliasing
(`const R = XStack; <R />` — the rule is name-based and cannot
follow a binding to its initializer); and styled() derivations
from non-stack primitives (styled Anchor, Input, View, ...),
which are not stacks and stay legal.

The allowlist is config-level, in the consuming repo's config —
the rule itself takes no options. The design system's recorded
allowlist (design-system #746): the Row/Col primitives' own
implementations (they render the raw stacks after resolving the
subset props) and SearchField's retained StyledContainer
(Option B, Stephen 2026-11-24 — its focus-within ring needs
pseudo-style props this Tamagui version accepts only in
styled() configs).

The one deliberate adaptation in the port: the report messages
are worded repo-neutrally instead of naming the design system's
`src/widgets/layout` directory — this package bakes in no repo's
layout (Stephen, 2026-10-24). The messageIds and the name-based
detection are carried over exactly.

The config wrapper is a standalone export (following the
`noPageStyling` precedent) — NOT folded into `react`: this rule
must apply only where a consumer scopes it, never across every
React file, and its allowlist is stated by the consuming repo as
its own off blocks. It deliberately carries NO `files:` globs;
consumers attach their own paths when spreading it. Consumption:
the design system scopes it to its widget, view, page, and icon
TSX globs at 'error' in its own config, with its recorded
allowlist and story files turned off through its own off blocks;
the apps' adoption is settled in their own plans (eciperay #854,
memorize #136). Severity: 'warn' (issue #27 severity policy;
promote on/after 2027-01-05). Consumers already enforcing the
rule at 'error', like the design system, override the severity
in their own config when adopting.

The ported test suite drops the DS suite's two config-level
cases (the DS repo's own eslint.config.ts wiring, and dormancy
under that repo's config) — they tested the design-system repo's
config, not this package. Their counterparts are the
shipped-config cases at the bottom of
`test/noDirectStacks.test.ts`: the fragment registers the rule
at 'warn' with no baked-in `files:` globs, and a consumer's own
scoping (plus its allowlist off blocks) decides where it fires.

## `no-margin-spacing`

A TypeScript port of the design-system's local
`design-system/no-margin-spacing` rule (`eslintRules/noMarginSpacing.mjs`
in spudly/design-system), promoted into this shared package by
issue #90 so the design system, Eciperay, and Memorize can all
consume it instead of the rule living DS-locally. Provenance:
design-system #209, from Stephen's direction on design-system
PR #195:

> we need to change how we add space between items. Space between
> items should be controlled by the parent (via gap and padding),
> not by setting margin on individual elements.

Semantics are the DS rule's, unchanged: in the files the
consumer's config scopes it to, the rule reports:

- Any Tamagui margin prop set on an element: `margin`,
  `marginTop`, `marginBottom`, `marginLeft`, `marginRight`,
  `marginHorizontal`, `marginVertical`, and the logical family
  (`marginStart`, `marginEnd`, `marginInline*`, `marginBlock*`).
  The set is derived from the Tamagui style-prop table (the DS
  rule's `styleProps.mjs`), so it tracks Tamagui rather than
  being hand-curated. A `$`-token value (`marginTop="$4"`) is
  the same prop and is reported the same way.
- Any margin key inside a style object carried by a
  style-bearing attribute: the `style` prop's object, a
  media/variant object (`$gtSm={{ ... }}`), a pseudo-style
  object (`hoverStyle`, `pressStyle`, ...), or a spread whose
  visible keys include one — whether the spread is the
  attribute itself (`{...(cond ? { marginTop: ... } : {})}`)
  or nested inside the object (`style={{ ...{ marginTop: 8 } }}`).
  Objects the rule cannot see into (opaque spreads, variables)
  are not inspected — the same sight limit the no-page-styling
  rule documents. An inline object on a NON-style attribute
  (e.g. `options={{ ... }}`) is data, not styling, and is
  likewise not inspected. Style arrays (`style={[...]}`) and
  style-bearing properties nested inside a spread object
  (`{...{ style: { ... } }}`) ARE inspected: their visible
  objects are style objects in every sense that matters here.

Deliberately NOT reported:

- Positioning offsets (`top`, `right`, `bottom`, `left`,
  `inset`, ...): positioning is not inter-item spacing.
- `styled()` config objects and other non-JSX objects: the
  issue scopes the rule to style props and `style` objects.
- Padding and gap: those are the parent-side mechanisms this
  rule exists to steer code toward.
- `marginTrim`: it adds no margin to the element — it controls
  how a container trims its CHILDREN's margins, which is
  parent-owned spacing behavior.

Margins that are not inter-item spacing at all — e.g. an `auto`
margin aligning an element inside its row — are still reported:
the rule is name-based and cannot judge intent. Such a line
carries an eslint-disable comment stating why it stays, which
is the explicit, in-code call-out #209 asks for instead of a
silent exemption.

The config wrapper is a standalone export (following the
`noPageStyling` precedent) — NOT folded into `react`: this rule
must apply only where a consumer scopes it, never across every
React file, and its exemptions (stories, and any line carrying
an eslint-disable that states why a non-spacing margin stays)
are stated by the consuming repo in its own config. It
deliberately carries NO `files:` globs; consumers attach their
own paths when spreading it. Consumption: the design system
scopes it to its widget, view, and page TSX globs at 'error' in
its own config, with story files turned off through its own off
blocks; the apps' adoption is settled in their own plans.
Severity: 'warn' (issue #27 severity policy; promote on/after
2027-01-05). Consumers already enforcing the rule at 'error',
like the design system, override the severity in their own
config when adopting.

The ported test suite drops the DS suite's two config-level
cases (the DS repo's own eslint.config.ts wiring, and dormancy
under that repo's config) — they tested the design-system repo's
config, not this package. Their counterparts are the
shipped-config cases at the bottom of
`test/noMarginSpacing.test.ts`.
