# Rule: better-tailwindcss/no-concatenated-classes

## Rule Description

Forbids building a class name by string concatenation. Tailwind generates utilities by scanning source text for complete class names, so a class assembled at runtime (for example `'bg-' + tone`) may never be generated and the element renders unstyled.

## Configuration

```js
{
  // ...
  'better-tailwindcss/no-concatenated-classes': 'warn',
  // ...
}
```

## Test setup

- Export: tailwind
- File: fixture.tsx

## Bad

```js
export function Box({tone}) {
  return <div className={'bg-' + tone} />;
}
```

## Good

```js
export function Box() {
  return <div className="flex" />;
}
```
