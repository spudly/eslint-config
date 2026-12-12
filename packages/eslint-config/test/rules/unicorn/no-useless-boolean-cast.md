# Rule: unicorn/no-useless-boolean-cast

## Rule Description

Forbids Boolean() casts on values returned from array predicate callbacks such as filter, where the result is already used as a boolean.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-boolean-cast': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const ready = items.filter(item => Boolean(item.ready));
```

## Good

```js
const ready = items.filter(item => item.ready);
```
