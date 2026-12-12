# Rule: unicorn/prefer-early-return

## Rule Description

Prefers returning early on the negative condition over wrapping the rest of the function in an else or a positive if block.

## Configuration

```js
{
  // ...
  'unicorn/prefer-early-return': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function load(user) {
  if (user) {
    const profile = buildProfile(user);
    return profile;
  }
}
```

## Good

```js
function load(user) {
  if (!user) {
    return null;
  }
  return buildProfile(user);
}
```
