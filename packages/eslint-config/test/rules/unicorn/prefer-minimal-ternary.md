# Rule: unicorn/prefer-minimal-ternary

## Rule Description

Prefers moving a ternary into the one part of an expression that actually varies, such as f(cond ? 1 : 2) instead of cond ? f(1) : f(2).

## Configuration

```js
{
  // ...
  'unicorn/prefer-minimal-ternary': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const x = cond ? f(1) : f(2);
```

## Good

```js
const x = f(cond ? 1 : 2);
```
