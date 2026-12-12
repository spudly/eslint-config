# Rule: unicorn/no-unnecessary-parameters

## Rule Description

Disallows parameters that receive the same value at every call site and are never used to vary behavior.

## Configuration

```js
{
  // ...
  'unicorn/no-unnecessary-parameters': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function add(a, b) {
  return a;
}
const x = add(1, 2);
const y = add(3, 2);
```

## Good

```js
function add(a, b) {
  return a + b;
}
const x = add(1, 2);
const y = add(3, 4);
```
