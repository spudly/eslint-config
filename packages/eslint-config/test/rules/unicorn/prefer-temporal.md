# Rule: unicorn/prefer-temporal

## Rule Description

Prefers the Temporal API over Date for date/time arithmetic patterns the rule recognizes, avoiding Date's mutation and parsing pitfalls.

## Configuration

```js
{
  // ...
  'unicorn/prefer-temporal': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const now = new Date();
```

## Good

```js
const now = Temporal.Now.instant();
```
