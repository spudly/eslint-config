# Rule: @typescript-eslint/no-unnecessary-template-expression

## Rule Description

Forbids template literal substitutions that add nothing — such as interpolating a literal value directly — since the template syntax only obscures a value that could be written plainly.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unnecessary-template-expression': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run() {
  const label = `count: ${42}`;
  return label;
}
```

## Good

```js
export function run(name: string) {
  const label = `hello ${name}`;
  return label;
}
```
