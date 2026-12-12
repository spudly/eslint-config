# Rule: unicorn/no-return-array-push

## Rule Description

Forbids returning the result of Array#push, which is the new length rather than the array, a frequent source of wrong-value bugs.

## Configuration

```js
{
  // ...
  'unicorn/no-return-array-push': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function add(items, item) {
  return items.push(item);
}
```

## Good

```js
function add(items, item) {
  items.push(item);
  return items;
}
```
