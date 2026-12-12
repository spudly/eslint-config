# Rule: unicorn/prefer-url-search-parameters

## Rule Description

Prefers the URLSearchParams API over manually splitting a query string on & and =, which mishandles encoding and repeated keys.

## Configuration

```js
{
  // ...
  'unicorn/prefer-url-search-parameters': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const pairs = query.split('&').map(pair => pair.split('='));
```

## Good

```js
const params = new URLSearchParams(query);
```
