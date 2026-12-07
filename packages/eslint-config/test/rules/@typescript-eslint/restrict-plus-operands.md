# Rule: @typescript-eslint/restrict-plus-operands

## Rule Description

Requires both operands of a `+` operation to be numbers, bigints, or strings (in valid combinations), since adding values of other types — such as plain objects — silently coerces them to strings and hides a likely bug.

## Configuration

```js
{
  // ...
  '@typescript-eslint/restrict-plus-operands': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export type Point = {
  x: number;
  y: number;
};

export function run(left: Point, right: Point) {
  return `combined: ${left + right}`;
}
```

## Good

```js
export function run(left: number, right: number) {
  return left + right;
}
```
