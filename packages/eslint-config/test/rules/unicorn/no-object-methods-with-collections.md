# Rule: unicorn/no-object-methods-with-collections

## Rule Description

Forbids using Object methods such as Object.keys on a Map or Set instance, which ignores the collection's entries; iterate the collection itself instead.

## Configuration

```js
{
  // ...
  'unicorn/no-object-methods-with-collections': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const keys = Object.keys(new Map());
```

## Good

```js
const keys = [...new Map().keys()];
```
