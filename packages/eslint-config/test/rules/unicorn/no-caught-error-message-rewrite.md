# Rule: unicorn/no-caught-error-message-rewrite

## Rule Description

Disallows rewriting the message of a caught error before rethrowing it.

## Configuration

```js
{
  // ...
  'unicorn/no-caught-error-message-rewrite': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
try {
  doWork();
} catch (error) {
  error.message = 'failed';
  throw error;
}
```

## Good

```js
try {
  doWork();
} catch (error) {
  throw error;
}
```
