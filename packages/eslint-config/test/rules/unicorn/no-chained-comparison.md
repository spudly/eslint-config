# Rule: unicorn/no-chained-comparison

## Rule Description

Forbids chained comparisons such as 0 <= x < 10, which JavaScript evaluates left-to-right as booleans rather than as a range check.

## Configuration

```js
{
  // ...
  'unicorn/no-chained-comparison': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const inRange = 0 <= value < 10;
```

## Good

```js
const inRange = value >= 0 && value < 10;
```
