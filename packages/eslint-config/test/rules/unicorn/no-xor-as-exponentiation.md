# Rule: unicorn/no-xor-as-exponentiation

## Rule Description

Forbids using the xor operator as if it were exponentiation, such as 2 ^ 8 intending 256; use the ** operator for powers.

## Configuration

```js
{
  // ...
  'unicorn/no-xor-as-exponentiation': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const size = 2 ^ 8;
```

## Good

```js
const size = 2 ** 8;
```
