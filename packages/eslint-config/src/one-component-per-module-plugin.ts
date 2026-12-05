import type {ESLint} from 'eslint';

import {collectExported} from './one-component-per-module-collect.js';
import {
  fileBaseName,
  isStoryFile,
  isTestFile,
} from './one-component-per-module-detection.js';
import type {
  ExportedComponent,
  RuleOptions,
} from './one-component-per-module-detection.js';
import type {AstNode} from './react-component-detection.js';

/**
 * One exported React component per module, named after the
 * module: extra exported components and file-name mismatches
 * are reported. Only exported components count; re-exports,
 * index, test, and story modules are exempt by default.
 * Detection is the heuristic in `react-component-detection.ts`.
 * Long form: docs/plugin-rationale.md.
 */

type ReportContext = {
  report(descriptor: {
    node: AstNode;
    messageId: string;
    data: {name: string; first?: string; file?: string};
  }): void;
};

function reportExported(
  context: ReportContext,
  exported: ExportedComponent[],
  checkFileName: boolean,
  baseName: string | undefined,
): void {
  if (exported.length === 0) return;
  const [first] = exported as [ExportedComponent];
  for (const extra of exported.slice(1)) {
    context.report({
      node: extra.node,
      messageId: 'multipleComponents',
      data: {
        name: extra.name ?? '(anonymous default export)',
        first: first.name ?? '(anonymous default export)',
      },
    });
  }
  if (!checkFileName || !baseName || !first.name) return;
  if (first.name !== baseName) {
    context.report({
      node: first.node,
      messageId: 'fileNameMismatch',
      data: {name: first.name, file: baseName},
    });
  }
}

const oneComponentPerModulePlugin: ESLint.Plugin = {
  rules: {
    'one-component-per-module': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'A module exports at most one React component, and the module (file) is named after the component it exports.',
        },
        messages: {
          fileNameMismatch:
            "Component '{{name}}' must live in a module named after it — this file is '{{file}}'. Rename the file to '{{name}}' (keeping its extension) or rename the component.",
          multipleComponents:
            "Module exports more than one React component: '{{name}}' is exported in addition to '{{first}}'. Move '{{name}}' into its own module named after it.",
        },
        schema: [
          {
            type: 'object',
            properties: {
              checkFileName: {type: 'boolean'},
              exemptIndexFiles: {type: 'boolean'},
              exemptStoryFiles: {type: 'boolean'},
              exemptTestFiles: {type: 'boolean'},
            },
            additionalProperties: false,
          },
        ],
      },
      create(context) {
        const options = (context.options[0] ?? {}) as RuleOptions;
        const checkFileName = options.checkFileName ?? true;
        const exemptIndexFiles = options.exemptIndexFiles ?? true;
        const exemptStoryFiles = options.exemptStoryFiles ?? true;
        const exemptTestFiles = options.exemptTestFiles ?? true;
        const filename =
          (context as {filename?: string}).filename ??
          (context as {getFilename?: () => string}).getFilename?.() ??
          '';
        const baseName = fileBaseName(filename);
        // Exempt file categories end the rule before any work:
        // both checks are skipped for the whole module.
        if (exemptTestFiles && isTestFile(filename)) return {};
        if (exemptStoryFiles && isStoryFile(filename)) return {};
        if (exemptIndexFiles && baseName === 'index') return {};
        return {
          'Program:exit'(program: AstNode) {
            reportExported(
              context,
              collectExported(program),
              checkFileName,
              baseName,
            );
          },
        };
      },
    },
  },
};

export default oneComponentPerModulePlugin;
