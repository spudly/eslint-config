# Rule: unicorn/no-computed-property-existence-check

## Rule Description

Forbids checking property existence with the `in` operator in the forms the rule covers, preferring Object.hasOwn, which ignores the prototype chain and states the intent directly.

## Configuration

```js
{
  // ...
  'unicorn/no-computed-property-existence-check': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const exists = key in record;
```

## Good

```js
const exists = Object.hasOwn(record, key);
```
