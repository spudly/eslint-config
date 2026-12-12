# Rule: unicorn/no-unnecessary-fetch-options

## Rule Description

Forbids fetch calls whose options argument is an empty object, which changes nothing about the request.

## Configuration

```js
{
  // ...
  'unicorn/no-unnecessary-fetch-options': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
fetch(url, {});
```

## Good

```js
fetch(url);
```
