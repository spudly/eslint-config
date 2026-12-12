# Rule: unicorn/no-top-level-assignment-in-function

## Rule Description

Forbids assigning to top-level (module-scope) variables from inside a function, which hides shared mutable state; return a value or use an explicit store instead.

## Configuration

```js
{
  // ...
  'unicorn/no-top-level-assignment-in-function': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
let total = 0;
function add(value) {
  total += value;
}
```

## Good

```js
let total = 0;
function add(value) {
  return total + value;
}
```
