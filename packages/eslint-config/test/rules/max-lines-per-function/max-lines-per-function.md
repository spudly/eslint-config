# Rule: max-lines-per-function/max-lines-per-function

## Rule Description

Flags a single function that runs past 30 lines of code (blank lines and comment-only lines skipped), nudging long functions to be split into named steps — with one exemption: React components are skipped entirely, because a component's length is driven by its JSX markup, not by logic complexity. This custom rule replaces the core `max-lines-per-function` rule (which has no component exemption) with identical limit and counting for every non-component function: a component is a PascalCase function whose own body returns JSX, or a PascalCase declarator annotated `FC<...>` / `React.FC<...>`, using the detection shared with the `component-declaration` rule; hooks and all other functions stay under the limit, including a long helper in the same file as a component.

## Configuration

```js
{
  // ...
  'max-lines-per-function/max-lines-per-function': [
    'error',
    {max: 30, skipBlankLines: true, skipComments: true},
  ],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.tsx

## Bad

```js
export function total() {
  let sum = 0;
  sum += 1;
  sum += 2;
  sum += 3;
  sum += 4;
  sum += 5;
  sum += 6;
  sum += 7;
  sum += 8;
  sum += 9;
  sum += 10;
  sum += 11;
  sum += 12;
  sum += 13;
  sum += 14;
  sum += 15;
  sum += 16;
  sum += 17;
  sum += 18;
  sum += 19;
  sum += 20;
  sum += 21;
  sum += 22;
  sum += 23;
  sum += 24;
  sum += 25;
  sum += 26;
  sum += 27;
  sum += 28;
  sum += 29;
  sum += 30;
  sum += 31;
  return sum;
}
```

## Good

```js
export const Widget = () => {
  return (
    <section>
      <p>One</p>
      <p>Two</p>
      <p>Three</p>
      <p>Four</p>
      <p>Five</p>
      <p>Six</p>
      <p>Seven</p>
      <p>Eight</p>
      <p>Nine</p>
      <p>Ten</p>
      <p>Eleven</p>
      <p>Twelve</p>
      <p>Thirteen</p>
      <p>Fourteen</p>
      <p>Fifteen</p>
      <p>Sixteen</p>
      <p>Seventeen</p>
      <p>Eighteen</p>
      <p>Nineteen</p>
      <p>Twenty</p>
      <p>Twenty-one</p>
      <p>Twenty-two</p>
      <p>Twenty-three</p>
      <p>Twenty-four</p>
      <p>Twenty-five</p>
      <p>Twenty-six</p>
      <p>Twenty-seven</p>
      <p>Twenty-eight</p>
      <p>Twenty-nine</p>
      <p>Thirty</p>
      <p>Thirty-one</p>
      <p>Thirty-two</p>
    </section>
  );
};
```
