# Rule: unicorn/prefer-object-define-properties

## Rule Description

Prefers a single Object.defineProperties call over repeated Object.defineProperty calls on the same object.

## Configuration

```js
{
  // ...
  'unicorn/prefer-object-define-properties': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
Object.defineProperty(target, 'a', {value: 1});
Object.defineProperty(target, 'b', {value: 2});
```

## Good

```js
Object.defineProperties(target, {
  a: {value: 1},
  b: {value: 2},
});
```
