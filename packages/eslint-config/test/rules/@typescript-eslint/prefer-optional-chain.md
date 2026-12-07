# Rule: @typescript-eslint/prefer-optional-chain

## Rule Description

Enforces using optional chaining (`?.`) instead of a chain of `&&` guards for a possibly-nullish value, since the optional chain states the nullish short-circuit directly and avoids repeating the guarded expression.

## Configuration

```js
{
  // ...
  '@typescript-eslint/prefer-optional-chain': 'warn',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export type Holder = {
  value: string;
};

export function run(holder: Holder | undefined) {
  return holder && holder.value;
}
```

## Good

```js
export type Holder = {
  value: string;
};

export function run(holder: Holder | undefined) {
  return holder?.value;
}
```
