# Rule: unicorn/prefer-uint8array-hex

## Rule Description

Prefers Uint8Array#toHex and Uint8Array.fromHex over manual per-byte hex conversions and Buffer hex decoding.

## Configuration

```js
{
  // ...
  'unicorn/prefer-uint8array-hex': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const hex = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
```

## Good

```js
const hex = bytes.toHex();
```
