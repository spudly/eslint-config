# Rule: unicorn/prefer-uint8array-base64

## Rule Description

Prefers the Uint8Array base64 methods (toBase64/fromBase64) over Buffer conversions for byte arrays, which also keeps the code portable beyond Node.

## Configuration

```js
{
  // ...
  'unicorn/prefer-uint8array-base64': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const text = Buffer.from(bytes).toString('base64');
```

## Good

```js
const text = bytes.toBase64();
```
