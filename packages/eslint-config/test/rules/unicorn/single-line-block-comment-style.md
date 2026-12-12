# Rule: unicorn/single-line-block-comment-style

## Rule Description

Requires block comments to use the multiline style consistently, so comment blocks have one predictable shape.

## Configuration

```js
{
  // ...
  'unicorn/single-line-block-comment-style': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
/* Load the defaults. */
const value = 1;
```

## Good

```js
/*
Load the defaults.
*/
const value = 1;
```
