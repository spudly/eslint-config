# Rule: unicorn/prefer-unary-minus

## Rule Description

Prefers the unary minus operator over multiplying by -1 or subtracting from zero to negate a value.

## Configuration

```js
{
  // ...
  'unicorn/prefer-unary-minus': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const negated = value * -1;
```

## Good

```js
const negated = -value;
```
