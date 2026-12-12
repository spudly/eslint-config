# Rule: unicorn/prefer-group-by

## Rule Description

Prefers Object.groupBy (or Map.groupBy) over manually accumulating groups into an object with a loop.

## Configuration

```js
{
  // ...
  'unicorn/prefer-group-by': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const groups = items.reduce((acc, item) => {
  const key = item.kind;
  acc[key] ??= [];
  acc[key].push(item);
  return acc;
}, {});
```

## Good

```js
const groups = Object.groupBy(items, item => item.kind);
```
