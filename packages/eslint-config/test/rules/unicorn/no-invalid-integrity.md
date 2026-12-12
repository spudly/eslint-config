# Rule: unicorn/no-invalid-integrity

## Rule Description

Disallows invalid subresource integrity metadata, whose hash must match a supported algorithm and digest length.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-integrity': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const el = <script src="app.js" integrity="sha256-abc" />;
```

## Good

```js
const el = (
  <script
    src="app.js"
    integrity="sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU="
  />
);
```
