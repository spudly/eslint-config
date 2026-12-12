# Rule: unicorn/prefer-private-class-fields

## Rule Description

Prefers native #private class fields over underscore-prefixed conventionally-private properties, so privacy is enforced by the language.

## Configuration

```js
{
  // ...
  'unicorn/prefer-private-class-fields': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
class Counter {
  _count = 0;
}
```

## Good

```js
class Counter {
  #count = 0;
}
```
