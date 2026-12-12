# Rule: unicorn/no-duplicate-loops

## Rule Description

Forbids calling intermediate-array methods such as filter or map directly in a for...of loop header, which hides the intermediate array; name the filtered list first.

## Configuration

```js
{
  // ...
  'unicorn/no-duplicate-loops': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
for (const item of items.filter(item => item.active)) {
  save(item);
}
```

## Good

```js
const active = items.filter(item => item.active);
for (const item of active) {
  save(item);
}
```
