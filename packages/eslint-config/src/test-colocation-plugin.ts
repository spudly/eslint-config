import path from 'node:path';

import type {ESLint} from 'eslint';

import {
  companionBaseOf,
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
 * Files under a dedicated `test/` directory are exempt, because
 * shared helpers live there by design. See docs/plugin-rationale.md.
 */

// AST nodes are handled structurally, as in the other local plugins.
type AstNode = any;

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
    const base = companionBaseOf(file);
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
  // first source file — so an orphan is reported only once.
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

const testColocationPlugin: ESLint.Plugin = {
  rules: {
    'exact-base-name': {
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
          Program(node) {
            checkProgram(context, node);
          },
        };
      },
    },
  },
};

export default testColocationPlugin;
