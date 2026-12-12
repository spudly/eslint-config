# Rule: unicorn/no-non-function-verb-prefix

## Rule Description

Flags properties whose names start with a verb such as get or set when the property is not callable.

## Configuration

```js
{
  // ...
  'unicorn/no-non-function-verb-prefix': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule requires type information to determine whether a verb-prefixed property is callable; the snippet harness lints without a type-aware program (no projectService), so no snippet can trigger it here. Its enablement is covered by the check-rules audit and the composed-config enumeration.
