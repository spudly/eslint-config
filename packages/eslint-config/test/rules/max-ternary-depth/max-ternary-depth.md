# Rule: max-ternary-depth/max-ternary-depth

## Rule Description

Ternaries may nest no more than the configured maximum number of levels deep (2 by default): a ternary nested inside another ternary's consequent or alternate counts toward the depth, so an else-if style chain in the alternate counts — `a ? x : b ? y : c ? z : w` is depth 3. Anything deeper must be rewritten as a function with early returns or a switch block.

## Configuration

```js
{
  // ...
  'max-ternary-depth/max-ternary-depth': ['warn', {max: 2}],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.tsx

## Bad

```js
const copy =
  status === 'a'
    ? 'A'
    : status === 'b'
      ? 'B'
      : status === 'c'
        ? 'C'
        : 'D';
export const el = <p>{copy}</p>;
```

## Good

```js
const copy = status === 'a' ? 'A' : status === 'b' ? 'B' : 'C';
export const el = <p>{copy}</p>;
```
