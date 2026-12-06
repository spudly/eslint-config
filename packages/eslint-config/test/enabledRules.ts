// Enumerates the rules each export actually enables, by composing
// every export as it ships and asking ESLint for the effective
// config of probe filenames. Judging by the composed config matters:
// the prettier block inside `base` switches four unicorn rules off
// even though src/unicorn.ts sets them 'error', so as shipped they
// need no fixture — if a composition change makes them effective,
// this enumeration counts them and ruleFixtures.test.ts demands
// fixtures. The `typescript` export is NOT enumerated here: its
// type-aware rules need a real on-disk project (projectService);
// its coverage lives in ts7Consumer.test.ts and `npm run check-rules`.
import {ESLint} from 'eslint';

import {
  base,
  coverageIgnore,
  jest,
  node,
  noClassnameOutsideComponents,
  noDirectStacks,
  noMarginSpacing,
  noPageStyling,
  react,
  reactNative,
  tailwind,
  typescript,
} from '../dist/index.js';
import reactPending from '../dist/react-pending.js';

export const EXPORTS = {
  base,
  coverageIgnore,
  jest,
  node,
  noClassnameOutsideComponents,
  noDirectStacks,
  noMarginSpacing,
  noPageStyling,
  react,
  reactNative,
  tailwind,
  reactPending,
};

const PROBES = {
  base: [
    'fixture.ts',
    'fixture.tsx',
    'fixture.js',
    'fixture.jsx',
    'fixture.cjs',
    'fixture.mjs',
  ],
  coverageIgnore: ['fixture.ts', 'fixture.js'],
  jest: [
    'fixture.test.ts',
    'fixture.test.js',
    'fixture.test.tsx',
    'fixture.test.jsx',
    'fixture.test.cjs',
    'fixture.spec.ts',
    'fixture.spec.js',
    'jest.setup.ts',
    'jest.setup.js',
    'jest.setup.cjs',
    'jest.env.ts',
    'jest.setupEnv.ts',
    '__tests__/fixture.ts',
    '__tests__/fixture.tsx',
    '__tests__/fixture.js',
    '__tests__/fixture.jsx',
  ],
  node: ['fixture.js'],
  // Rules-only export like `node`: as shipped it carries no `files:`
  // globs, so only ESLint's default-matched extensions enumerate it;
  // consumers attach their own page/view globs (see the README).
  // Same rules-only shape as noPageStyling below.
  noClassnameOutsideComponents: ['fixture.js'],
  noDirectStacks: ['fixture.js'],
  noMarginSpacing: ['fixture.js'],
  noPageStyling: ['fixture.js'],
  react: ['fixture.ts', 'fixture.tsx', 'fixture.jsx'],
  reactNative: ['fixture.ts', 'fixture.tsx', 'fixture.jsx'],
  tailwind: ['fixture.tsx', 'fixture.jsx'],
  reactPending: ['fixture.ts', 'fixture.tsx', 'fixture.jsx'],
};

// Exports whose rules are exercised only through real-file fixtures
// (issue #116): the `typescript` export is deliberately NOT part of
// EXPORTS above — enumerating it here would demand fixtures for all
// ~120 type-aware rules at once. Real-file fixtures name these
// exports in their Test setup and are linted / config-checked
// against them individually (see ruleFixtures.test.ts).
export const REAL_FILE_EXPORTS = {typescript};

export function severityOf(value: unknown) {
  const severity = Array.isArray(value) ? (value as unknown[])[0] : value;
  const byNumber: Record<number, string> = {0: 'off', 1: 'warn', 2: 'error'};
  return (
    (typeof severity === 'number' ? byNumber[severity] : undefined) ?? severity
  );
}

/** Map of ruleId -> Set of export names that enable it. */
export async function loadEnabledRules() {
  const enabled = new Map<string, Set<string>>();
  for (const [exportName, blocks] of Object.entries(EXPORTS)) {
    const eslint = new ESLint({
      overrideConfig: blocks,
      overrideConfigFile: true,
    });
    for (const probe of PROBES[exportName as keyof typeof PROBES]) {
      const config = (await eslint.calculateConfigForFile(probe)) as
        {rules?: Record<string, unknown>} | undefined;
      for (const [ruleId, value] of Object.entries(config?.rules ?? {})) {
        if (severityOf(value) === 'off') continue;
        if (!enabled.has(ruleId)) enabled.set(ruleId, new Set<string>());
        enabled.get(ruleId)?.add(exportName);
      }
    }
  }
  return enabled;
}
