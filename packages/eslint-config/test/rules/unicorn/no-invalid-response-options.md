# Rule: unicorn/no-invalid-response-options

## Rule Description

Disallows invalid options in Response constructors and static methods, such as a status outside the allowed range.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-response-options': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const response = new Response('ok', {status: 99});
```

## Good

```js
const response = new Response('ok', {status: 200});
```
