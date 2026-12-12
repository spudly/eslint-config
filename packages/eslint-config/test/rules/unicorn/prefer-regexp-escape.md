# Rule: unicorn/prefer-regexp-escape

## Rule Description

Prefers RegExp.escape over hand-rolled escaping of user text before embedding it in a regular expression.

## Configuration

```js
{
  // ...
  'unicorn/prefer-regexp-escape': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
```

## Good

```js
const escaped = RegExp.escape(text);
```
