# Rule: unicorn/no-transition-all

## Rule Description

Forbids the CSS transition-all shorthand (transition: all), which animates every property including layout properties.

## Configuration

```js
{
  // ...
  'unicorn/no-transition-all': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule inspects CSS declarations; this package's fixtures lint JavaScript/TypeScript snippets under the base export, which registers no CSS files, so no JS snippet can trigger it. Its enablement is covered by the check-rules audit and the composed-config enumeration.
