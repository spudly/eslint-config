# Rule: unicorn/no-selector-as-dom-name

## Rule Description

Forbids selector syntax in DOM names — such as a leading dot in a classList.add name — since DOM name arguments are plain names, not selectors.

## Configuration

```js
{
  // ...
  'unicorn/no-selector-as-dom-name': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
element.classList.add('.active');
```

## Good

```js
element.classList.add('active');
```
