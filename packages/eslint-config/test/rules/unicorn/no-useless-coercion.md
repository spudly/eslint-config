# Rule: unicorn/no-useless-coercion

## Rule Description

Forbids type coercions that cannot change the value, such as applying String() to a template literal result or unary plus to a number literal.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-coercion': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const text = String(`count: ${count}`);
```

## Good

```js
const text = `count: ${count}`;
```
