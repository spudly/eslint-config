# Rule: unicorn/no-ineffective-csp-directives

## Rule Description

Disallows Content-Security-Policy directives that browsers ignore when delivered through a meta element, such as frame-ancestors.

## Configuration

```js
{
  // ...
  'unicorn/no-ineffective-csp-directives': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const head = (
  <meta http-equiv="Content-Security-Policy" content="frame-ancestors 'none'" />
);
```

## Good

```js
const head = (
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'" />
);
```
