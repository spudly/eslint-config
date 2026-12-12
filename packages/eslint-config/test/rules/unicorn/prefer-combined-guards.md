# Rule: unicorn/prefer-combined-guards

## Rule Description

Prefers combining consecutive guard statements with identical exit statements into a single compound condition.

## Configuration

```js
{
  // ...
  'unicorn/prefer-combined-guards': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function run(a, b) {
  if (!a) return;
  if (!b) return;
  work();
}
```

## Good

```js
function run(a, b) {
  if (!a || !b) return;
  work();
}
```
