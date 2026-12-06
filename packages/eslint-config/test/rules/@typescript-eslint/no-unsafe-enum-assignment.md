# Rule: @typescript-eslint/no-unsafe-enum-assignment

## Rule Description

Forbids assigning a plain number or string to a variable typed as an enum, so enum-typed values can only come from the enum's own members.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-enum-assignment': 'error',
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

export function run() {
  const direction: Direction = 42;
  return direction;
}
```

## Good

```js
enum Direction {
  Up,
  Down,
}

export function run() {
  const direction: Direction = Direction.Up;
  return direction;
}
```
