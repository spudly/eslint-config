# Rule: unicorn/prefer-url-href

## Rule Description

Prefers reading a URL's href property over calling toString on the URL object, stating the intent directly.

## Configuration

```js
{
  // ...
  'unicorn/prefer-url-href': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const url = new URL('https://example.com');
const text = url.toString();
```

## Good

```js
const url = new URL('https://example.com');
const text = url.href;
```
