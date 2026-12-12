# Rule: unicorn/prefer-boolean-return

## Rule Description

Prefers returning a boolean expression directly over if/else branches that return true and false.

## Configuration

```js
{
  // ...
  'unicorn/prefer-boolean-return': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function check(value) {
  if (value > 0) {
    return true;
  }
  return false;
}
```

## Good

```js
function check(value) {
  return value > 0;
}
```
