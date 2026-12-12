# Rule: unicorn/prefer-options-parameter

## Rule Description

Prefers an options object over optional positional parameters.

## Configuration

```js
{
  // ...
  'unicorn/prefer-options-parameter': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule reports parameters declared optional with TypeScript syntax (parameter.optional, e.g. `function f(a?: number)`); the plain JS parser used by the snippet harness cannot parse TypeScript optional-parameter syntax, so no snippet can exercise it here. Its enablement is covered by the check-rules audit and the composed-config enumeration.
