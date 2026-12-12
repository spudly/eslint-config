# Rule: unicorn/operator-assignment

## Rule Description

Requires compound assignment operators such as += where a variable is assigned an expression that starts with itself, keeping updates concise.

## Configuration

```js
{
  // ...
  'unicorn/operator-assignment': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
count = count + 1;
```

## Good

```js
count += 1;
```
