# Rule: unicorn/prefer-iterator-zip

## Rule Description

Prefers Iterator.zip over manually indexing two collections in parallel inside a loop.

## Configuration

```js
{
  // ...
  'unicorn/prefer-iterator-zip': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const zipped = [];
for (let i = 0; i < Math.min(a.length, b.length); i++) {
  zipped.push([a[i], b[i]]);
}
```

## Good

```js
const zipped = Iterator.zip([a.values(), b.values()]);
```
