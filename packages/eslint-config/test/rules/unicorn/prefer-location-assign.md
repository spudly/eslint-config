# Rule: unicorn/prefer-location-assign

## Rule Description

Prefers location.assign over assigning to location.href for navigation, stating the navigation intent directly.

## Configuration

```js
{
  // ...
  'unicorn/prefer-location-assign': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
location.href = '/next';
```

## Good

```js
location.assign('/next');
```
