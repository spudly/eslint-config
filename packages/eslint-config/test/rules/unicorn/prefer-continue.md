# Rule: unicorn/prefer-continue

## Rule Description

Prefers continue at the top of a loop over wrapping the whole loop body in an if, keeping the main path unindented.

## Configuration

```js
{
  // ...
  'unicorn/prefer-continue': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
for (const item of items) {
  if (item.active) {
    save(item);
    log(item);
  }
}
```

## Good

```js
for (const item of items) {
  if (!item.active) {
    continue;
  }
  save(item);
  log(item);
}
```
