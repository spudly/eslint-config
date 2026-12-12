# Rule: unicorn/prefer-promise-try

## Rule Description

Prefers Promise.try over wrapping a possibly-sync call in new Promise or an async IIFE to normalize it into a promise.

## Configuration

```js
{
  // ...
  'unicorn/prefer-promise-try': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const result = new Promise(resolve => resolve(compute()));
```

## Good

```js
const result = Promise.try(() => compute());
```
