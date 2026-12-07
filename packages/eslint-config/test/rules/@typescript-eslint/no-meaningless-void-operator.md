# Rule: @typescript-eslint/no-meaningless-void-operator

## Rule Description

Forbids using the `void` operator on anything other than a call's return value, since `void` is meaningful only when it discards a result a call produced; applying it to a plain value discards nothing and only adds noise.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-meaningless-void-operator': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run() {
  void 42;
}
```

## Good

```js
declare function compute(): number;

export function run() {
  void compute();
}
```
