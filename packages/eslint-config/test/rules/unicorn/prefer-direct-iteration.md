# Rule: unicorn/prefer-direct-iteration

## Rule Description

Prefers iterating a collection directly over calling its default iterator method (.entries(), .keys(), or .values()) in the consuming expression, when the method is the collection's own default iterator.

## Configuration

```js
{
  // ...
  'unicorn/prefer-direct-iteration': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
for (const entry of new Map().entries()) {
  use(entry);
}
```

## Good

```js
for (const entry of new Map()) {
  use(entry);
}
```
