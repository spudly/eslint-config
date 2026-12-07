# Rule: @typescript-eslint/no-unnecessary-boolean-literal-compare

## Rule Description

Forbids comparing a boolean value directly against a boolean literal such as `=== true`, since the value already is a boolean and the comparison adds noise without changing the result.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unnecessary-boolean-literal-compare': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(flag: boolean) {
  return flag === true;
}
```

## Good

```js
export function run(flag: boolean) {
  return flag;
}
```
