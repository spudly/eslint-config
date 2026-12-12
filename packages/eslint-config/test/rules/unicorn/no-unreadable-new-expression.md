# Rule: unicorn/no-unreadable-new-expression

## Rule Description

Forbids new expressions whose result is immediately chained in a way that hides what was constructed, preferring a named intermediate value.

## Configuration

```js
{
  // ...
  'unicorn/no-unreadable-new-expression': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const year = new Date().getFullYear();
```

## Good

```js
const now = new Date();
const year = now.getFullYear();
```
