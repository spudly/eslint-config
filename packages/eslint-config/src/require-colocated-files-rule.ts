import path from 'node:path';

import type {ESLint} from 'eslint';

import type {AstNode} from './ast-node.js';
import {isAllowedFile} from './no-create-element-bindings.js';
import {
  isComponentModule,
  isReExportModule,
  isTypeOnlyModule,
} from './require-colocated-files-detection.js';
import {readListing, sourceBaseOf} from './test-colocation-listing.js';

/**
 * Every non-test module must have a colocated unit test, and
 * every component module must additionally have a colocated
 * Storybook story (issue #144; Stephen's directive, 2026-12-12 —
 * this shared rule replaces the per-repo CI inventory checks of
 * design-system #1032 and its siblings). The rule checks the
 * filesystem for the expected siblings and reports on the
 * module when one is missing. Exemptions, the platform-module
 * sharing rule, and the options: docs/plugin-rationale.md.
 */

type RuleOptions = {
  tests?: boolean;
  stories?: boolean;
  ignore?: string[];
};

type RuleContext = {
  physicalFilename?: string;
  filename: string;
  cwd: string;
  options: unknown[];
  report(descriptor: {
    node: AstNode;
    messageId: string;
    data: {file: string; expected: string};
  }): void;
};

const PLATFORM_SUFFIX = /\.(native|ios|android|web)$/u;
const NON_SOURCE_FILE = /\.(?:test|spec|stories)(?:\.e2e)?\.[^.]+$/u;

function escapeRegExp(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`);
}

function siblingExists(
  files: string[],
  bases: string[],
  kind: 'test' | 'stories',
): boolean {
  const middle = kind === 'test' ? '(?:test|spec)' : 'stories';
  return bases.some(base => {
    const pattern = new RegExp(
      String.raw`^${escapeRegExp(base)}\.${middle}(?:\.e2e)?\.[^.]+$`,
      'u',
    );
    return files.some(file => pattern.test(file));
  });
}

function candidateBases(base: string): string[] {
  const platform = PLATFORM_SUFFIX.exec(base);
  return platform
    ? [base, base.slice(0, base.length - platform[0].length)]
    : [base];
}

type Prepared = {
  options: RuleOptions;
  bases: string[];
  files: string[];
  ownName: string;
  base: string;
};

function prepare(context: RuleContext, node: AstNode): Prepared | null {
  const filename = context.physicalFilename ?? context.filename;
  if (!filename || !path.isAbsolute(filename)) return null;
  const ownName = path.basename(filename);
  if (ownName.endsWith('.d.ts') || NON_SOURCE_FILE.test(ownName)) {
    return null;
  }
  const base = sourceBaseOf(ownName);
  if (base === null) return null;
  const options = (context.options[0] ?? {}) as RuleOptions;
  if (isAllowedFile(options.ignore ?? [], filename)) return null;
  const directory = path.dirname(filename);
  const segments = new Set(
    path.relative(context.cwd, directory).split(path.sep),
  );
  if (segments.has('test') || segments.has('__tests__')) {
    return null;
  }
  if (isTypeOnlyModule(node) || isReExportModule(node)) return null;
  const listing = readListing(directory);
  if (!listing) return null;
  return {
    options,
    bases: candidateBases(base),
    files: listing.files,
    ownName,
    base,
  };
}

function checkProgram(context: RuleContext, node: AstNode): void {
  const prepared = prepare(context, node);
  if (!prepared) return;
  const {options, bases, files, ownName, base} = prepared;
  if (options.tests !== false && !siblingExists(files, bases, 'test')) {
    context.report({
      node,
      messageId: 'missingTest',
      data: {file: ownName, expected: `${base}.test`},
    });
  }
  const needsStory =
    options.stories !== false &&
    isComponentModule(node) &&
    !siblingExists(files, bases, 'stories');
  if (needsStory) {
    context.report({
      node,
      messageId: 'missingStory',
      data: {file: ownName, expected: `${base}.stories`},
    });
  }
}

const requireColocatedFilesRule: NonNullable<ESLint.Plugin['rules']>[string] = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require a colocated test for every source module and a colocated story for every component module',
    },
    messages: {
      missingTest:
        "Module '{{file}}' has no colocated test file. Add a sibling test named '{{expected}}.<ext>' beside the module (the established `.test.<ext>`, `.test.e2e.<ext>`, and `.spec.<ext>` conventions all count), or list the module in the rule's `ignore` option while it is a known gap.",
      missingStory:
        "Component module '{{file}}' has no colocated story file. Add a sibling story named '{{expected}}.<ext>' beside the module, or list the module in the rule's `ignore` option while it is a known gap.",
    },
    schema: [
      {
        type: 'object',
        properties: {
          tests: {type: 'boolean'},
          stories: {type: 'boolean'},
          ignore: {type: 'array', items: {type: 'string'}},
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    return {
      Program(node: AstNode) {
        checkProgram(context, node);
      },
    };
  },
};

export default requireColocatedFilesRule;
