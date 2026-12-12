# Rule: unicorn/no-array-splice

## Rule Description

Forbids Array#splice in favor of the non-mutating toSpliced or explicit slice/spread constructions, so the original array is not silently changed.

## Configuration

```js
{
  // ...
  'unicorn/no-array-splice': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
let items = [1, 2, 3];
items.splice(1, 1);
```

## Good

```js
let items = [1, 2, 3];
items = items.toSpliced(1, 1);
```
