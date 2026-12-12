# Rule: unicorn/no-double-comparison

## Rule Description

Forbids pairs of comparisons joined by a logical operator that collapse into a single comparison, such as `a < b || a === b`, which is just `a <= b`.

## Configuration

```js
{
  // ...
  'unicorn/no-double-comparison': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const atMost = a < b || a === b;
```

## Good

```js
const atMost = a <= b;
```
