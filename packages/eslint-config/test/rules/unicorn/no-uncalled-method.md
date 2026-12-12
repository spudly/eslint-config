# Rule: unicorn/no-uncalled-method

## Rule Description

Forbids referencing a well-known method without calling it, such as reading [1, 2, 3].includes as a value, which yields the function object instead of the intended result.

## Configuration

```js
{
  // ...
  'unicorn/no-uncalled-method': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const f = [1, 2, 3].includes;
```

## Good

```js
const f = [1, 2, 3].includes(2);
```
