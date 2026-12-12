# Rule: unicorn/no-duplicate-logical-operands

## Rule Description

Forbids repeating the same operand in a logical expression, such as a || a, which adds nothing and usually signals a typo for a different operand.

## Configuration

```js
{
  // ...
  'unicorn/no-duplicate-logical-operands': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const ok = ready || ready;
```

## Good

```js
const ok = ready || forced;
```
