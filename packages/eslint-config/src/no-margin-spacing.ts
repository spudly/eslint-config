import type {Linter} from 'eslint';

import noMarginSpacingPlugin from './no-margin-spacing-plugin.js';

/**
 * No margin spacing in scoped files (issue #90; design-system
 * #209): the ported `no-margin-spacing/no-margin-spacing` rule
 * bans Tamagui margin props and margin keys in style objects, so
 * inter-item spacing is expressed by the parent — gap on the
 * parent stack or padding on the parent container — never by
 * margins on individual elements. See
 * `no-margin-spacing-plugin.ts` for the port and its semantics.
 *
 * A standalone export (following the `noPageStyling` precedent) —
 * NOT folded into `react`: this rule must apply only where a
 * consumer scopes it, never across every React file, and its
 * exemptions (stories, and any line carrying an eslint-disable
 * that states why a non-spacing margin stays) are stated by the
 * consuming repo in its own config.
 *
 * This export deliberately carries NO `files:` globs (Stephen,
 * 2026-10-24: the shared config must not bake in any repo's
 * directory layout). Spreading it bare would apply the rule
 * everywhere, so always attach your own paths:
 *
 * ```ts
 * ...noMarginSpacing.map(block => ({
 *   ...block,
 *   files: ['src/widgets/**', 'src/views/**', 'src/pages/**'],
 * })),
 * ```
 *
 * Consumption: the design system scopes it to its widget, view,
 * and page TSX globs at 'error' in its own config, with story
 * files turned off through its own off blocks; the apps' adoption
 * is settled in their own plans.
 *
 * Severity: 'warn' (issue #27 severity policy: a newly enabled rule
 * starts at 'warn' and promotes to 'error' after one month —
 * promote on/after 2027-01-05 by the monthly promotion task).
 * Consumers already enforcing the rule at 'error', like the design
 * system, override the severity in their own config when adopting.
 */
export const noMarginSpacing: Linter.Config[] = [
  {
    plugins: {'no-margin-spacing': noMarginSpacingPlugin},
    rules: {'no-margin-spacing/no-margin-spacing': 'warn'},
  },
];

export default noMarginSpacing;
