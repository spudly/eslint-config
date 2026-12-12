# Rule: unicorn/prefer-object-destructuring-defaults

## Rule Description

Prefers defaults inside an object destructuring pattern over building a default object literal and spreading the real options over it just to read one property.

## Configuration

```js
{
  // ...
  'unicorn/prefer-object-destructuring-defaults': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const {retries} = {retries: 3, ...options};
```

## Good

```js
const {retries = 3} = options;
```
