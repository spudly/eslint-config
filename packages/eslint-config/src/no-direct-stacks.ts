import type {Linter} from 'eslint';

import noDirectStacksPlugin from './no-direct-stacks-plugin.js';

/**
 * No direct Tamagui stacks in scoped files (issue #89;
 * design-system #746): the ported
 * `no-direct-stacks/no-direct-stacks` rule bans JSX elements named
 * XStack/YStack and styled() derivations from them, so layout
 * composes through the Row/Col/Spacer primitives instead. See
 * `no-direct-stacks-plugin.ts` for the port and its semantics.
 *
 * A standalone export (following the `noPageStyling` precedent) —
 * NOT folded into `react`: this rule must apply only where a
 * consumer scopes it, never across every React file, and its
 * allowlist (the Row/Col primitives' own implementations,
 * SearchField's retained styled container) is stated by the
 * consuming repo as its own off blocks.
 *
 * This export deliberately carries NO `files:` globs (Stephen,
 * 2026-10-24: the shared config must not bake in any repo's
 * directory layout). Spreading it bare would apply the rule
 * everywhere, so always attach your own paths:
 *
 * ```ts
 * ...noDirectStacks.map(block => ({
 *   ...block,
 *   files: ['src/widgets/**', 'src/views/**', 'src/pages/**', 'src/icons/**'],
 * })),
 * ```
 *
 * Consumption: the design system scopes it to its widget, view,
 * page, and icon TSX globs at 'error' in its own config, with its
 * recorded allowlist and story files turned off through its own
 * off blocks; the apps' adoption is settled in their own plans
 * (eciperay #854, memorize #136).
 *
 * Severity: 'warn' (issue #27 severity policy: a newly enabled rule
 * starts at 'warn' and promotes to 'error' after one month —
 * promote on/after 2027-01-05 by the monthly promotion task).
 * Consumers already enforcing the rule at 'error', like the design
 * system, override the severity in their own config when adopting.
 */
export const noDirectStacks: Linter.Config[] = [
  {
    plugins: {'no-direct-stacks': noDirectStacksPlugin},
    rules: {'no-direct-stacks/no-direct-stacks': 'warn'},
  },
];

export default noDirectStacks;
