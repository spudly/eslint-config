# Rule: unicorn/no-useless-continue

## Rule Description

Forbids continue statements at the end of a loop body, where they do nothing because the iteration would end anyway.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-continue': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
for (const item of items) {
  save(item);
  continue;
}
```

## Good

```js
for (const item of items) {
  save(item);
}
```
