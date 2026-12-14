# Rule: import-x/avoid-re-export-all

## Rule Description

Forbids `export * from '...'`, which re-exports another module's entire surface without naming any of it: consumers cannot see what the module actually provides, and tree-shaking and dead-code analysis lose track of the bindings.

## Configuration

```js
{
  // ...
  'import-x/avoid-re-export-all': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```ts
export * from './sibling';
```

## Good

```ts
export {sibling} from './sibling';
```
