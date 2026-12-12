# Rule: unicorn/prefer-array-from-async

## Rule Description

Prefers Array.fromAsync for collecting an async iterable over manually pushing awaited values in a for-await loop.

## Configuration

```js
{
  // ...
  'unicorn/prefer-array-from-async': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const results = [];
for await (const item of stream) {
  results.push(item);
}
```

## Good

```js
const results = await Array.fromAsync(stream);
```
