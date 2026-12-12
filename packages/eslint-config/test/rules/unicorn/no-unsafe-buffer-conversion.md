# Rule: unicorn/no-unsafe-buffer-conversion

## Rule Description

Forbids constructing a typed array or Buffer from a view's .buffer without its byteOffset and byteLength, which silently exposes the whole backing buffer instead of the view's slice.

## Configuration

```js
{
  // ...
  'unicorn/no-unsafe-buffer-conversion': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const bytes = new Uint8Array(view.buffer);
```

## Good

```js
const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
```
