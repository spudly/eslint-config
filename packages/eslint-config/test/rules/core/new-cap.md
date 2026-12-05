# Rule: new-cap

## Rule Description

Requires constructor names to begin with a capital letter (`newIsCap`) and forbids calling a capitalized function without `new` (`capIsNew`): capitalized functions are classes, constructors, or React components, so they must be constructed with `new` or rendered as components, never called directly. The global built-ins callable without `new` by design (`Array`, `Boolean`, `Date`, `Error`, `Function`, `Number`, `Object`, `RegExp`, `String`, `Symbol`, `BigInt`) are exempt when they reference the global binding.

## Configuration

```js
{
  // ...
  'new-cap': ['warn', {newIsCap: true, capIsNew: true}],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function Person(name) {
  this.name = name;
}
const person = Person('Ada');
const element = Badge({label: 'New'});
```

## Good

```js
function Person(name) {
  this.name = name;
}
const person = new Person('Ada');
const count = Number('42');
const label = String(42);
```
