# Rule: @typescript-eslint/no-generated-empty-object-type

## Rule Description

Forbids type operations that resolve to the empty object type `{}`, such as an `Omit` that removes every property, since `{}` accepts almost any non-nullish value and almost certainly is not the type that was intended.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-generated-empty-object-type': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export type Value = Omit<{name: string}, 'name'>;
```

## Good

```js
export type Value = Omit<{name: string; label: string}, 'name'>;
```
