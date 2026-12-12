# Rule: unicorn/prefer-regexp-exec

## Rule Description

Prefers RegExp#exec over String#match for non-global regular expressions, which is the more direct API.

## Configuration

```js
{
  // ...
  'unicorn/prefer-regexp-exec': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const match = 'abc123'.match(/\d+/);
```

## Good

```js
const match = /\d+/.exec('abc123');
```
