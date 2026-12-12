import {base, typescript} from './packages/eslint-config/src/index.ts';

// Dogfood: this repo lints its own sources with the shared config —
// `typescript` first, then `base` (which already contains import-x,
// unicorn, the CommonJS overrides, and the coverage-ignore
// discipline) — and holds its own comments to that discipline. The
// repo consumes the side-by-side TS6/TS7 shape itself (issue #67):
// its resolvable `typescript` is TypeScript 6 (aliased to
// @typescript/typescript6) for the lint runtime, and TypeScript 7 is
// installed under the `typescript7` alias (see
// packages/eslint-config/package.json; the consumer fixture in
// test/ts7Consumer.test.ts proves the TS7-by-path typecheck).
export default [
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      // Real-file fixture materializations (issue #116): intentionally
      // bad code generated under packages/eslint-config/.tmp-*/ by the
      // fixture harness and removed after the run — never lint it.
      '**/.tmp-*/**',
    ],
  },
  ...typescript,
  ...base,
  {
    // Workspace package directories are named for their npm packages
    // (kebab-case: eslint-config, commitlint-config), which can never
    // satisfy unicorn/filename-case's camelCase directory check. The
    // directory names are fixed by the package names, so the rule is
    // off inside those two packages; everywhere else in the repo
    // (including packages/tooling, a single-word name) it still runs.
    files: ['packages/eslint-config/**', 'packages/commitlint-config/**'],
    rules: {'unicorn/filename-case': 'off'},
  },
  {
    // Config files are declarative rule tables — length is data,
    // not complexity — so max-lines is off for the eslint-config
    // package's config sources (Stephen's directive, 2026-12-12:
    // the unicorn rule table lives in a single unicorn.ts again).
    // Everywhere else in the repo max-lines still runs.
    files: ['packages/eslint-config/src/**'],
    rules: {'max-lines': 'off'},
  },
  {
    // The tooling package is a Node CLI: `process` and console output
    // are its interface, so the browser-oriented globals and the
    // no-console rule do not apply to its executable file.
    files: ['packages/tooling/cli.ts'],
    languageOptions: {globals: {console: 'readonly', process: 'readonly'}},
    rules: {'no-console': 'off'},
  },
];
