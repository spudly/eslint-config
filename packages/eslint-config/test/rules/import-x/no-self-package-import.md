# Rule: import-x/no-self-package-import

## Rule Description

Forbids a package importing itself by its own package name through its `exports` map, which routes the import through the published surface instead of the source file next door and can load a second copy of the module.

## Configuration

```js
{
  // ...
  'import-x/no-self-package-import': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule fires when a file inside a package imports that package's own name, which requires the importing file to live in a real package on disk with a `package.json` `exports` map the resolver can walk. Snippets are linted as virtual text (lintText), so there is no enclosing package for the import to resolve against.
