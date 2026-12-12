# Rule: unicorn/no-subtraction-comparison

## Rule Description

Forbids comparisons written as subtraction, such as a - b > 0, preferring the direct comparison a > b, which is clearer and avoids overflow-style surprises.

## Configuration

```js
{
  // ...
  'unicorn/no-subtraction-comparison': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const greater = a - b > 0;
```

## Good

```js
const greater = a > b;
```
