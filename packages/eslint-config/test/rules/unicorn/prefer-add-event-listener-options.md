# Rule: unicorn/prefer-add-event-listener-options

## Rule Description

Prefers passing options to addEventListener in the object form the rule recommends over the legacy boolean capture argument.

## Configuration

```js
{
  // ...
  'unicorn/prefer-add-event-listener-options': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
element.addEventListener('click', handler, true);
```

## Good

```js
element.addEventListener('click', handler, {capture: true});
```
