#!/usr/bin/env node
/**
 * check-rules — config-currency audit for @spudly/eslint-config
 * (issue #2): every rule available in the installed ESLint core and
 * in every plugin this package composes gets an explicit entry
 * somewhere in the package; deprecated/removed entries do not
 * linger. It enumerates the built composed config from ESLint 10's
 * own metadata (eslint-find-rules cannot run under ESLint 10).
 * Report categories, scope notes, and policy: docs/config-rationale.md,
 * "check-rules audit". Run `npm run build` first.
 */
import process from 'node:process';

import {builtinRules} from 'eslint/use-at-your-own-risk';
import prettierConfig from 'eslint-config-prettier';

import * as pkg from '../dist/index.js';
import reactPending from '../dist/react-pending.js';

import {computeDeprecatedUnknown, computeMissing} from './checkRulesAudit.js';
import type {RuleInfo} from './checkRulesAudit.js';

const EXPORTS = [
  'base',
  'coverageIgnore',
  'jest',
  'node',
  'noClassnameOutsideComponents',
  'noDirectStacks',
  'noMarginSpacing',
  'noPageStyling',
  'react',
  'reactNative',
  'tailwind',
  'typescript',
  'typescriptPendingIgnores',
];

type RuleObject = {
  meta?: {
    deprecated?: boolean | {replacedBy?: {rule?: {name?: string}}[]};
  };
};

type FlatConfigBlock = {
  plugins?: Record<string, {rules?: Record<string, unknown>}>;
  rules?: Record<string, unknown>;
};

/** ruleId -> {deprecated: boolean, replacedBy: string[], source: string} */
const available = new Map<string, RuleInfo>();
/**
 * ruleId -> Set of export names that configure it, in blocks this
 * package owns (the audit categories judge these). The prettier block
 * is upstream-owned and excluded here; see `decided` below.
 */
const configured = new Map<string, Set<string>>();
/**
 * Every ruleId decided anywhere in the shipped composition, including
 * the prettier block's still-existing core ids — the Missing category
 * judges this set.
 */
const decided = new Map<string, Set<string>>();
/** plugin prefixes registered by any export. */
const registeredPrefixes = new Set<string>();
/** rule object -> Set of ruleIds it is registered under (aliases). */
const idsByRuleObject = new Map<object, Set<string>>();

function deprecationOf(rule: unknown): {
  deprecated: boolean;
  replacedBy: string[];
} {
  const dep = (rule as RuleObject | undefined)?.meta?.deprecated;
  if (!dep) return {deprecated: false, replacedBy: []};
  const replacedBy =
    typeof dep === 'object' && Array.isArray(dep.replacedBy)
      ? dep.replacedBy
          .map(entry => entry.rule?.name)
          .filter((name): name is string => name !== undefined)
      : [];
  return {deprecated: true, replacedBy};
}

function registerAvailable(
  ruleId: string,
  rule: unknown,
  source: string,
): void {
  available.set(ruleId, {...deprecationOf(rule), source});
  if (rule && (typeof rule === 'object' || typeof rule === 'function')) {
    if (!idsByRuleObject.has(rule)) idsByRuleObject.set(rule, new Set());
    idsByRuleObject.get(rule)?.add(ruleId);
  }
}

// eslint-disable-next-line @typescript-eslint/no-deprecated -- builtinRules is the only core-rule enumeration API ESLint 10 exposes; the use-at-your-own-risk types mark the whole entry point deprecated with no replacement
for (const [name, rule] of builtinRules) {
  registerAvailable(name, rule, 'eslint core');
}

// The pending export ships subpath-only (issue #8), so it is not a
// key of the root module; it is audited alongside the root exports
// under the name 'reactPending' (see the header's scope notes).
const pkgExports = pkg as unknown as Record<string, unknown>;
const EXPORT_SOURCES: [string, unknown][] = [
  ...EXPORTS.map((name): [string, unknown] => [name, pkgExports[name]]),
  ['reactPending', reactPending],
];

for (const [exportName, blocks] of EXPORT_SOURCES) {
  if (!Array.isArray(blocks)) continue;
  for (const block of blocks as FlatConfigBlock[]) {
    if (block.plugins) {
      for (const [prefix, plugin] of Object.entries(block.plugins)) {
        registeredPrefixes.add(prefix);
        for (const [ruleName, rule] of Object.entries(plugin.rules ?? {})) {
          registerAvailable(
            `${prefix}/${ruleName}`,
            rule,
            `plugin '${prefix}' (export '${exportName}')`,
          );
        }
      }
    }
    const isPrettierBlock = block.rules && block.rules === prettierConfig.rules;
    for (const ruleId of Object.keys(block.rules ?? {})) {
      if (isPrettierBlock) {
        // Upstream-owned block: never audited, but its still-existing
        // core ids are real decisions shipped in `base` and count
        // toward Missing. Its other ids are defensive entries for
        // plugins and ancient ESLint versions (see header).
        if (!ruleId.includes('/') && available.has(ruleId)) {
          if (!decided.has(ruleId)) decided.set(ruleId, new Set());
          decided.get(ruleId)?.add(exportName);
        }
        continue;
      }
      if (!configured.has(ruleId)) configured.set(ruleId, new Set());
      configured.get(ruleId)?.add(exportName);
      if (!decided.has(ruleId)) decided.set(ruleId, new Set());
      decided.get(ruleId)?.add(exportName);
    }
  }
}

const {deprecated, unknown} = computeDeprecatedUnknown(
  available,
  configured,
  registeredPrefixes,
);
const missing = computeMissing(available, decided, idsByRuleObject);

const sections: [string, string[]][] = [
  ['DEPRECATED rules still configured (policy: remove them)', deprecated],
  ['REMOVED / UNKNOWN rules still configured (policy: remove them)', unknown],
  [
    'MISSING rules with no explicit entry (policy: add one; off needs a rationale comment)',
    missing,
  ],
];

const log = (line: string) => process.stdout.write(`${line}\n`);
let findings = 0;
for (const [title, list] of sections) {
  list.sort();
  findings += list.length;
  log(`\n${title}: ${list.length}`);
  for (const line of list) log(`  - ${line}`);
}

if (findings > 0) {
  log(
    `\ncheck-rules: ${findings} finding(s). See issue #2 for the policy each category follows.`,
  );
  process.exit(1);
}
log(
  '\ncheck-rules: clean — every available rule is explicitly configured, none deprecated or unknown.',
);
