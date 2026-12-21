# Rule: unicorn/no-adjacent-block-comments

## Rule Description

Disallows adjacent plain block comments that can be merged into a single block comment.

## Configuration

```js
{
  // ...
  'unicorn/no-adjacent-block-comments': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
/* First note. */
/* Second note. */
const value = 1;
```

## Good

```js
/* First note. Second note. */
const value = 1;
```
