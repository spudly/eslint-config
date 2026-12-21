# Rule: unicorn/prefer-map-get

## Rule Description

Prefers reusing the result of `Map#get()` when checking for and reading an entry, instead of a separate `has()` check followed by `get()`.

## Configuration

```js
{
  // ...
  'unicorn/prefer-map-get': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only reports when TypeScript type information proves the receiver is a `Map` whose values cannot be `undefined`: it reads the checker's type for the receiver through `withTypeInformation`, which returns no result when there is no type-aware program, and the snippet harness lints with no type-aware program (verified against the rule source in eslint-plugin-unicorn v81, where `hasSupportedMapValues` falls back to `false` without a program). No snippet in this harness can therefore make the rule fire. Its enablement is covered by the check-rules audit and the composed-config enumeration.
