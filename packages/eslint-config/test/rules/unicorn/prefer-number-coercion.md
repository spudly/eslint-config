# Rule: unicorn/prefer-number-coercion

## Rule Description

Prefers the Number() coercion forms the rule recommends over parseInt/parseFloat or unary-plus idioms it flags for plain numeric conversion.

## Configuration

```js
{
  // ...
  'unicorn/prefer-number-coercion': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const value = parseFloat(text);
```

## Good

```js
const value = Number(text);
```
