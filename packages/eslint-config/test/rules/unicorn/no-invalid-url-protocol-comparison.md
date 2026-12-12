# Rule: unicorn/no-invalid-url-protocol-comparison

## Rule Description

Disallows comparisons against URL#protocol values that can never match, such as a protocol string missing its trailing colon.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-url-protocol-comparison': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const url = new URL('https://example.com');
if (url.protocol === 'https') {
  load();
}
```

## Good

```js
const url = new URL('https://example.com');
if (url.protocol === 'https:') {
  load();
}
```
