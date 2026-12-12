# Rule: unicorn/no-incomplete-accessor-override

## Rule Description

Disallows a subclass accessor that overrides only the getter or only the setter of an inherited accessor pair, silently dropping the other half.

## Configuration

```js
{
  // ...
  'unicorn/no-incomplete-accessor-override': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule reports subclass accessors that override only half of an inherited getter/setter pair, which requires TypeScript `override` accessor syntax; the plain JS parser used by the snippet harness fails to parse that syntax (verified: parsing error on the accessor), so no snippet can exercise it here. Its enablement is covered by the check-rules audit and the composed-config enumeration.
