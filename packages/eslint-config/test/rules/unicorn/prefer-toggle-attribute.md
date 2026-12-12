# Rule: unicorn/prefer-toggle-attribute

## Rule Description

Prefers Element#toggleAttribute over setAttribute/removeAttribute pairs guarded by hasAttribute.

## Configuration

```js
{
  // ...
  'unicorn/prefer-toggle-attribute': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
if (element.hasAttribute('hidden')) {
  element.removeAttribute('hidden');
} else {
  element.setAttribute('hidden', '');
}
```

## Good

```js
element.toggleAttribute('hidden');
```
