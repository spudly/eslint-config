# Rule: unicorn/prefer-url-can-parse

## Rule Description

Prefers URL.canParse over try/catch around the URL constructor used only to test whether a string parses.

## Configuration

```js
{
  // ...
  'unicorn/prefer-url-can-parse': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function isValid(text) {
  try {
    new URL(text);
    return true;
  } catch {
    return false;
  }
}
```

## Good

```js
function isValid(text) {
  return URL.canParse(text);
}
```
