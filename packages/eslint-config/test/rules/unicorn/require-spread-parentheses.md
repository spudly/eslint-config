# Rule: unicorn/require-spread-parentheses

## Rule Description

Requires parentheses around complex spread arguments, whose precedence is otherwise easy to misread.

## Configuration

```js
{
  // ...
  'unicorn/require-spread-parentheses': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const merged = [...(a ?? b)];
```

## Good

```js
const merged = [...(a ?? b)];
```
