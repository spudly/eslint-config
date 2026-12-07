# Rule: @typescript-eslint/dot-notation

## Rule Description

Requires dot notation instead of bracket notation when accessing a property with a valid identifier name, since the dot form is shorter, easier to read, and lets the compiler check the property name.

## Configuration

```js
{
  // ...
  '@typescript-eslint/dot-notation': 'warn',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export type Settings = {
  theme: string;
};

export function run(settings: Settings) {
  return settings['theme'];
}
```

## Good

```js
export type Settings = {
  theme: string;
};

export function run(settings: Settings) {
  return settings.theme;
}
```
