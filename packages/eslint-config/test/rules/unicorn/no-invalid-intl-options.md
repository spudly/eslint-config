# Rule: unicorn/no-invalid-intl-options

## Rule Description

Disallows invalid or ignored option values passed to Intl constructors, which would otherwise fail or be silently dropped.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-intl-options': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const formatter = new Intl.DateTimeFormat('en-US', {weekday: 'extra-long'});
```

## Good

```js
const formatter = new Intl.DateTimeFormat('en-US', {weekday: 'long'});
```
