# Rule: unicorn/no-prevent-default-in-passive-listener

## Rule Description

Disallows calling preventDefault() inside a passive event listener, where the browser ignores it.

## Configuration

```js
{
  // ...
  'unicorn/no-prevent-default-in-passive-listener': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
element.addEventListener(
  'touchstart',
  event => {
    event.preventDefault();
  },
  {passive: true},
);
```

## Good

```js
element.addEventListener(
  'touchstart',
  event => {
    event.preventDefault();
  },
  {passive: false},
);
```
