# Rule: unicorn/no-mismatched-map-key

## Rule Description

Forbids checking one Map key with has() and then reading a different key with get() in the guarded block, which is almost always a copy-paste error.

## Configuration

```js
{
  // ...
  'unicorn/no-mismatched-map-key': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
if (map.has('a')) {
  use(map.get('b'));
}
```

## Good

```js
if (map.has('a')) {
  use(map.get('a'));
}
```
