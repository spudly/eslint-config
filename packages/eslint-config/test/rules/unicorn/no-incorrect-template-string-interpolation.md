# Rule: unicorn/no-incorrect-template-string-interpolation

## Rule Description

Forbids template literals whose interpolation is written outside the placeholder or with mismatched braces, so the intended value never reaches the string.

## Configuration

```js
{
  // ...
  'unicorn/no-incorrect-template-string-interpolation': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const label = `total: $ {count}`;
```

## Good

```js
const label = `total: ${count}`;
```
