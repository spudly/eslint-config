import type {Linter} from 'eslint';

import noClassnameOutsideComponentsPlugin from './no-classname-outside-components-plugin.js';

/**
 * No `className` outside reusable components (issue #93): the
 * ported `no-classname-outside-components/no-classname-outside-
 * components` rule bans the `className` attribute in scoped
 * files, so styling stays inside reusable components and code
 * outside them composes those components. See
 * `no-classname-outside-components-plugin.ts` for the port and
 * its semantics.
 *
 * A standalone export (following the `noPageStyling` precedent) —
 * NOT folded into `react`: this rule must apply only where a
 * consumer scopes it, never across every React file.
 *
 * This export deliberately carries NO `files:` globs (Stephen,
 * 2026-10-24: the shared config must not bake in any repo's
 * directory layout). Spreading it bare would apply the rule
 * everywhere, so always attach your own paths:
 *
 * ```ts
 * ...noClassnameOutsideComponents.map(block => ({
 *   ...block,
 *   files: ['packages/app/src/**', 'packages/web/src/**'],
 * })),
 * ```
 *
 * Consumption: Eciperay keeps its section 10a block shape — its
 * app/web TSX globs as `files:`, its `src/components` and
 * `*.test.tsx` carve-outs as `ignores:` on the mapped block —
 * and overrides the severity to `error` in its own config, as
 * it enforced the local rule.
 *
 * Severity: 'warn' (issue #27 severity policy: a newly enabled
 * rule starts at 'warn' and promotes to 'error' after one
 * month — promote on/after 2027-01-05 by the monthly promotion
 * task). Consumers already enforcing the rule at 'error', like
 * Eciperay, override the severity in their own config when
 * adopting.
 */
export const noClassnameOutsideComponents: Linter.Config[] = [
  {
    plugins: {
      'no-classname-outside-components':
        noClassnameOutsideComponentsPlugin,
    },
    rules: {
      'no-classname-outside-components/no-classname-outside-components':
        'warn',
    },
  },
];

export default noClassnameOutsideComponents;
