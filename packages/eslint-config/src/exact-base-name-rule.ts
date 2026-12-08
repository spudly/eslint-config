import path from 'node:path';

import type {ESLint} from 'eslint';

import type {AstNode} from './ast-node.js';
import {
  companionBaseOf,
  nonLintableCompanionBaseOf,
  readListing,
  snapshotMatches,
  sourceBaseOf,
} from './test-colocation-listing.js';
import type {DirectoryListing} from './test-colocation-listing.js';

/**
 * Test files must be colocated with the file they test and share
 * its exact base name, case unchanged. Companions include
 * `.test.*`, `.test.e2e.*`, `.test.steps.md`, and `.stories.*`
 * files, plus snapshots starting with the source base name.
 * Lintable companions (`.test.*`, `.test.e2e.*`, `.stories.*`)
 * are reported only on the orphan file itself when it is linted;
 * the directory scan from a source file reports only the
 * companions ESLint never lints — `*.test.steps.md` files and
 * snapshots — so unrelated source files do not carry reports
 * (and `eslint-disable` comments) for orphans they have nothing
 * to do with. Files under a dedicated `test/` directory are
 * exempt, because shared helpers live there by design. See
 * docs/plugin-rationale.md.
 */

type RuleContext = {
  physicalFilename?: string;
  filename: string;
  cwd: string;
  report(descriptor: {
    node: AstNode;
    messageId: string;
    data: {file: string; base?: string};
  }): void;
};

type CompanionCheck = {
  context: RuleContext;
  node: AstNode;
  listing: DirectoryListing;
  ownName: string;
  sourceBases: Set<string>;
};

function reportCompanions(check: CompanionCheck): void {
  const {context, node, listing, ownName, sourceBases} = check;
  for (const file of listing.files) {
    if (file === ownName) continue;
    const base = nonLintableCompanionBaseOf(file);
    if (base !== null && !sourceBases.has(base)) {
      context.report({node, messageId: 'orphanCompanion', data: {file, base}});
    }
  }
  for (const file of listing.snapshotFiles) {
    if (!snapshotMatches(file, sourceBases)) {
      context.report({node, messageId: 'orphanSnapshot', data: {file}});
    }
  }
}

function checkSourceCompanions(check: CompanionCheck): void {
  const {listing, ownName} = check;
  if (sourceBaseOf(ownName) === null) return;
  // One deterministic reporter per directory — the alphabetically
  // first source file — so a non-lintable orphan (a steps file or
  // a snapshot, which ESLint never lints itself) is reported only
  // once.
  const [firstSource] = listing.files
    .filter(file => sourceBaseOf(file) !== null)
    .sort();
  if (firstSource !== ownName) return;
  reportCompanions(check);
}

function checkProgram(context: RuleContext, node: AstNode): void {
  const filename = context.physicalFilename ?? context.filename;
  if (!filename || !path.isAbsolute(filename)) return;
  const directory = path.dirname(filename);
  // Only path segments below the working directory count: a
  // checkout under a parent directory named `test` must not
  // disable the rule for shared helpers in a `test/` folder.
  const relativeDirectory = path.relative(context.cwd, directory);
  if (relativeDirectory.split(path.sep).includes('test')) return;
  const listing = readListing(directory);
  if (!listing) return;
  const sourceBases = new Set(
    listing.files
      .map(sourceBaseOf)
      .filter((base): base is string => base !== null),
  );
  const ownName = path.basename(filename);
  const ownBase = companionBaseOf(ownName);
  if (ownBase !== null) {
    if (!sourceBases.has(ownBase)) {
      context.report({
        node,
        messageId: 'orphanTest',
        data: {file: ownName, base: ownBase},
      });
    }
    return;
  }
  checkSourceCompanions({context, node, listing, ownName, sourceBases});
}

const testColocationRule: NonNullable<ESLint.Plugin['rules']>[string] = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require test files to be colocated with the file they test and share its exact base name',
    },
    messages: {
      orphanTest:
        "Test file '{{file}}' has no sibling source file with the exact base name '{{base}}'. Test files must be colocated with the file they test and share its exact base name (case unchanged, no added underscores or hyphens).",
      orphanCompanion:
        "Companion file '{{file}}' has no sibling source file with the exact base name '{{base}}'. Test companions must be colocated with the file they test and share its exact base name (case unchanged, no added underscores or hyphens).",
      orphanSnapshot:
        "Snapshot file '{{file}}' does not start with the exact base name of any sibling source file. Snapshot files must live in a colocated '__snapshots__' directory and start with the name of the file they test.",
    },
    schema: [],
  },
  create(context) {
    return {
      Program(node: AstNode) {
        checkProgram(context, node);
      },
    };
  },
};

export default testColocationRule;
