# Rule: unicorn/no-constant-zero-expression

## Rule Description

Forbids arithmetic expressions that always evaluate to zero, such as x + -0 folds the rule recognizes, which are dead weight or a sign of a mistaken edit.

## Configuration

```js
{
  // ...
  'unicorn/no-constant-zero-expression': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const total = count * 0;
```

## Good

```js
const total = 0;
```
