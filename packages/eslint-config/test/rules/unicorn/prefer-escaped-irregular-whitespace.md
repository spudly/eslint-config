# Rule: unicorn/prefer-escaped-irregular-whitespace

## Rule Description

Prefers escape sequences over literal irregular whitespace characters in strings, which are invisible in source.

## Configuration

```js
{
  // ...
  'unicorn/prefer-escaped-irregular-whitespace': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const label = 'a b';
```

## Good

```js
const label = 'a\u00A0b';
```
