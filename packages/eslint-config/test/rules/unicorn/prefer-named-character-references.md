# Rule: unicorn/prefer-named-character-references

## Rule Description

Prefers named character references over numeric character references.

## Configuration

```js
{
  // ...
  'unicorn/prefer-named-character-references': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.tsx

## Bad

```js
const copyright = <p>&#169; 2026</p>;
```

## Good

```js
const copyright = <p>&copy; 2026</p>;
```
