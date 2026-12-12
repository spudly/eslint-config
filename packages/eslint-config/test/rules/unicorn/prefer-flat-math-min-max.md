# Rule: unicorn/prefer-flat-math-min-max

## Rule Description

Prefers flat Math.min/Math.max calls over nested calls, which read as one flat list of candidates.

## Configuration

```js
{
  // ...
  'unicorn/prefer-flat-math-min-max': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const smallest = Math.min(Math.min(a, b), c);
```

## Good

```js
const smallest = Math.min(a, b, c);
```
