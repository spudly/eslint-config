# Rule: @typescript-eslint/no-unnecessary-type-arguments

## Rule Description

Forbids explicitly passing a type argument that is already the declared default for that type parameter, since the explicit argument restates what the generic already assumes and can drift out of sync with it.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unnecessary-type-arguments': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function identity<T = string>(value: T) {
  return value;
}

export function run() {
  return identity<string>('hello');
}
```

## Good

```js
export function identity<T = string>(value: T) {
  return value;
}

export function run() {
  return identity('hello');
}
```
