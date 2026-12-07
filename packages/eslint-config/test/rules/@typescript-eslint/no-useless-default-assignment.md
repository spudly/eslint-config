# Rule: @typescript-eslint/no-useless-default-assignment

## Rule Description

Forbids default values that can never be used, such as a destructuring default for a property whose type is not optional, since the default is dead code that misleads readers about whether the value can be missing.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-useless-default-assignment': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export type Options = {
  label: string;
};

export function run(options: Options) {
  const {label = 'untitled'} = options;
  return label;
}
```

## Good

```js
export type Options = {
  label?: string;
};

export function run(options: Options) {
  const {label = 'untitled'} = options;
  return label;
}
```
