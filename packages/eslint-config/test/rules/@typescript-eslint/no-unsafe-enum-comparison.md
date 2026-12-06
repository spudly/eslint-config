# Rule: @typescript-eslint/no-unsafe-enum-comparison

## Rule Description

Forbids comparing an enum value against a plain number or string, so enum comparisons always name an actual member of the enum.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-enum-comparison': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
enum Direction {
  Up,
  Down,
}

export function isUp(direction: Direction) {
  return direction === 0;
}
```

## Good

```js
enum Direction {
  Up,
  Down,
}

export function isUp(direction: Direction) {
  return direction === Direction.Up;
}
```
