# Rule: unicorn/no-loop-iterable-mutation

## Rule Description

Forbids mutating an iterable while looping over it, which skips or repeats elements in ways that are hard to predict.

## Configuration

```js
{
  // ...
  'unicorn/no-loop-iterable-mutation': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
for (const item of items) {
  items.push(item.next);
}
```

## Good

```js
for (const item of items) {
  visit(item);
}
```
