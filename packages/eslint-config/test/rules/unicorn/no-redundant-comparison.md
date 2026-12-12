# Rule: unicorn/no-redundant-comparison

## Rule Description

Forbids comparisons that are redundant because another condition in the same expression already implies them, such as checking b > 3 alongside a === b and a > 3.

## Configuration

```js
{
  // ...
  'unicorn/no-redundant-comparison': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
if (a === b && a > 3 && b > 3) {
  run();
}
```

## Good

```js
if (a === b && a > 3) {
  run();
}
```
