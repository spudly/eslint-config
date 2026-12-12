# Rule: unicorn/prefer-iterable-in-constructor

## Rule Description

Prefers passing an iterable directly to collection constructors such as new Set(iterable) over creating the collection and adding elements in a loop.

## Configuration

```js
{
  // ...
  'unicorn/prefer-iterable-in-constructor': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const set = new Set();
for (const item of items) {
  set.add(item);
}
```

## Good

```js
const set = new Set(items);
```
