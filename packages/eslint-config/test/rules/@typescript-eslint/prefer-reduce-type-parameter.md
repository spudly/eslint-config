# Rule: @typescript-eslint/prefer-reduce-type-parameter

## Rule Description

Enforces passing the accumulator type as a type parameter to `Array.prototype.reduce()` instead of asserting the initial value's type, since the type parameter types the whole reduction while the assertion only patches the seed value.

## Configuration

```js
{
  // ...
  '@typescript-eslint/prefer-reduce-type-parameter': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(values: string[]) {
  return values.reduce(
    (acc: string[], value) => {
      acc.push(value);
      return acc;
    },
    [] as string[],
  );
}
```

## Good

```js
export function run(values: string[]) {
  return values.reduce<string[]>((acc, value) => {
    acc.push(value);
    return acc;
  }, []);
}
```
