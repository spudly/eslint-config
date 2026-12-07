# Rule: @typescript-eslint/no-unnecessary-condition

## Rule Description

Forbids conditions whose outcome the types already decide — such as testing a value that can never be nullish or falsy — since the check can never change the branch taken and usually signals a stale guard or a wrong type.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unnecessary-condition': 'error',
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
  if (values) {
    return values.length;
  }
  return 0;
}
```

## Good

```js
export function run(values: string[] | undefined) {
  if (values) {
    return values.length;
  }
  return 0;
}
```
