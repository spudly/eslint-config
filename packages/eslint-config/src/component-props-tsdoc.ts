import type {Linter} from 'eslint';

import componentPropsTsdocPlugin from './component-props-tsdoc-plugin.js';

/**
 * Component props TSDoc descriptions (issue #95): the
 * `component-props-tsdoc/component-props-tsdoc` rule requires
 * every property declared in an exported React component's
 * props type to carry a TSDoc block comment with a non-empty
 * description (a bare tag block or an empty comment does not
 * satisfy it). See `component-props-tsdoc-plugin.ts` for the
 * exact detection heuristic (shared with
 * `component-declaration`: an exported PascalCase function whose
 * own body returns JSX, or a declarator annotated `FC<...>`,
 * plus call-wrapped components) and its documented scope
 * decisions:
 *
 * - The props type resolves syntactically in the same file: a
 *   named type alias or interface, an inline object type, or an
 *   intersection of those.
 * - Properties inherited via an interface `extends` clause or
 *   an intersection's named-type member are checked where they
 *   are declared, not re-flagged at every consumer; an imported
 *   props type is left to its own module.
 *
 * Folded into the `react` export (following the
 * component-declaration and one-component-per-module
 * precedents) — not a standalone export, per the small export
 * surface Stephen directed on 2026-10-24.
 *
 * Severity: 'warn' (issue #27 severity policy: a newly enabled
 * rule starts at 'warn' and promotes to 'error' after one month
 * — promote on/after 2027-01-05 by the monthly promotion task).
 */
export const componentPropsTsdoc: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {'component-props-tsdoc': componentPropsTsdocPlugin},
    rules: {'component-props-tsdoc/component-props-tsdoc': 'warn'},
  },
];

export default componentPropsTsdoc;
