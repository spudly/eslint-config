# Rule: unicorn/no-repeated-call-wrappers

## Rule Description

Disallows wrapping every call to a local function in the same conversion wrapper, when the function could return the wrapped value directly.

## Configuration

```js
{
  // ...
  'unicorn/no-repeated-call-wrappers': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function show(value) {
  return value;
}
const a = String(show(first));
const b = String(show(second));
```

## Good

```js
function show(value) {
  return String(value);
}
const a = show(first);
const b = show(second);
```
