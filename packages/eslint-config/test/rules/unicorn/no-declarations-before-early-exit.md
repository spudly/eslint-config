# Rule: unicorn/no-declarations-before-early-exit

## Rule Description

Requires declarations used only after an early-exit guard to be moved below the guard, so the happy path reads first and unused work is not done before the exit.

## Configuration

```js
{
  // ...
  'unicorn/no-declarations-before-early-exit': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function load(user) {
  const name = user.name;
  if (!user) return null;
  return name;
}
```

## Good

```js
function load(user) {
  if (!user) {
    return null;
  }
  const profile = buildProfile(user);
  return profile;
}
```
