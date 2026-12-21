# Rule: unicorn/prefer-string-coercion

## Rule Description

Prefers `String()` for decimal string conversion of numbers over calling `.toString()` on a number.

## Configuration

```js
{
  // ...
  'unicorn/prefer-string-coercion': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const text = (42).toString();
```

## Good

```js
const text = String(42);
```
