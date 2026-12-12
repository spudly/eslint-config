# Rule: unicorn/prefer-promise-static-methods

## Rule Description

Prefers Promise.resolve and Promise.reject over a Promise constructor that only resolves or rejects with a single value.

## Configuration

```js
{
  // ...
  'unicorn/prefer-promise-static-methods': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const ready = new Promise(resolve => {
  resolve(42);
});
```

## Good

```js
const ready = Promise.resolve(42);
```
