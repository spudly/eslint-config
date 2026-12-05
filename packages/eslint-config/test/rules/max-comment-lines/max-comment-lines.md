# Rule: max-comment-lines/max-comment-lines

## Rule Description

No comment block may span more than the configured maximum number of lines (10 by default): a block comment (including JSDoc) is measured by its source span, and a run of consecutive standalone line comments — `//` comments on successive lines with no code or blank line between them — counts as one block, so splitting a long comment into `//` lines does not evade the cap. Anything needing more lines belongs in markdown documentation, not in code.

## Configuration

```js
{
  // ...
  'max-comment-lines/max-comment-lines': ['warn', {max: 10}],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
/*
 * One
 * Two
 * Three
 * Four
 * Five
 * Six
 * Seven
 * Eight
 * Nine
 */
export const x = 1;
```

## Good

```js
/*
 * One
 * Two
 * Three
 */
export const x = 1;

// A short run
// of line comments
export const y = 2;
```
