# Rule: unicorn/prefer-await

## Rule Description

Prefers async/await over promise chaining with then/catch where the rule can rewrite the flow, keeping asynchronous code in the sequential style.

## Configuration

```js
{
  // ...
  'unicorn/prefer-await': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function load() {
  return fetch(url).then(response => response.json());
}
```

## Good

```js
async function load() {
  const response = await fetch(url);
  return response.json();
}
```
