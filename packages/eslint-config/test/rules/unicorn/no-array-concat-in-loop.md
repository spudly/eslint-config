# Rule: unicorn/no-array-concat-in-loop

## Rule Description

Forbids building an array with concat inside a loop, which copies the array on every iteration; push or spread once instead.

## Configuration

```js
{
  // ...
  'unicorn/no-array-concat-in-loop': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
let result = [];
for (const item of items) {
  result = result.concat(item);
}
```

## Good

```js
const result = [];
for (const item of items) {
  result.push(item);
}
```
