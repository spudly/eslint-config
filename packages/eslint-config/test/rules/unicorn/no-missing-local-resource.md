# Rule: unicorn/no-missing-local-resource

## Rule Description

Forbids referencing local resource files that do not exist, such as an import of a relative path the rule resolves and cannot find.

## Configuration

```js
{
  // ...
  'unicorn/no-missing-local-resource': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule resolves referenced resources (imports, URLs, CSS/HTML references) against the real file system around the linted file; lintText snippets have no real file location or sibling files, so no snippet can exercise its missing-resource report here. Its enablement is covered by the check-rules audit and the composed-config enumeration.
