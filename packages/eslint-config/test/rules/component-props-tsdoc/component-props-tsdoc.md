# Rule: component-props-tsdoc/component-props-tsdoc

## Rule Description

Every property declared in an exported React component's props type must carry a TSDoc block comment with a non-empty description — an empty comment or a block containing only tags (such as `@deprecated`) does not satisfy it. The props type resolves syntactically in the same file (a named type alias or interface, an inline object type, or an intersection of those, via an `FC<Props>` annotation or the component function's typed first parameter); properties inherited through an interface `extends` clause or an intersection's named-type member are checked where they are declared, not re-flagged at every consumer, and an imported props type is left to its own module.

## Configuration

```js
{
  // ...
  'component-props-tsdoc/component-props-tsdoc': 'warn',
  // ...
}
```

## Test setup

- Export: react
- File: fixture.tsx

## Not snippet-testable

The rule operates on TypeScript props types (type aliases, interfaces, and `FC<Props>` annotations), and this fixture harness lints snippets under the composed `react` export with ESLint's default JavaScript parser, which cannot parse TypeScript type declarations at all — so neither the canonical Good snippet nor any typed case can be expressed here. Real behavior is covered by the dedicated tests in `test/componentPropsTsdoc.test.ts`, which drive the rule through the typescript-eslint parser on TSX snippets (documented and undocumented props, empty and tag-only TSDoc, FC and inline props types, interfaces and intersections with inherited members, shared props types, function and call-wrapped components, specifier-list exports, and the non-exported / non-component / imported-type exemptions).
