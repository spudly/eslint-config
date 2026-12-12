# Rule: unicorn/no-url-in-search-params

## Rule Description

Disallows passing a full URL as a URLSearchParams value, where it is percent-encoded instead of parsed.

## Configuration

```js
{
  // ...
  'unicorn/no-url-in-search-params': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const params = new URLSearchParams('https://example.com/?a=1');
```

## Good

```js
const params = new URLSearchParams('?a=1');
```
