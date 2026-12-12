# Rule: unicorn/no-useless-logical-operand

## Rule Description

Forbids logical operands that can never change the result, such as true || x or a condition repeated with a constant that decides it.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-logical-operand': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const ok = true || ready;
```

## Good

```js
const ok = true;
```
