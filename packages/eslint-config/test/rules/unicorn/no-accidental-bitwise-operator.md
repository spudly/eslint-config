# Rule: unicorn/no-accidental-bitwise-operator

## Rule Description

Catches bitwise operators used where a logical operator was almost certainly intended: a mistyped short-circuit guard such as `user & user.name`, or a `|` fallback with a non-numeric right side such as `options | {}`.

## Configuration

```js
{
  // ...
  'unicorn/no-accidental-bitwise-operator': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const name = user & user.name;
```

## Good

```js
const name = user && user.name;
```
