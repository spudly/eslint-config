# Rule: unicorn/consistent-export-decorator-position

## Rule Description

Requires decorators on exported classes to sit above the export statement, in one consistent position.

## Configuration

```js
{
  // ...
  'unicorn/consistent-export-decorator-position': ['warn', 'above'],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule operates on decorator syntax, which the plain JS parser used by the snippet harness cannot parse (decorators need the TypeScript or Babel parser), so no snippet can exercise it here. Its enablement is covered by the check-rules audit and the composed-config enumeration.
