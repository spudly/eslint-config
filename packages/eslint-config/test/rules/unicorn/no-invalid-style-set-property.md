# Rule: unicorn/no-invalid-style-set-property

## Rule Description

Disallows invalid arguments to CSSStyleDeclaration#setProperty, such as a missing value or an invalid priority.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-style-set-property': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
element.style.setProperty('fontSize', '12px');
```

## Good

```js
element.style.setProperty('font-size', '12px');
```
