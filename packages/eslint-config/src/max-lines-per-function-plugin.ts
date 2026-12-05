import type {ESLint} from 'eslint';

import {
  functionName,
  isEmbedded,
  isIIFE,
  parseOptions,
} from './max-lines-per-function-helpers.js';
import type {
  SourceCodeLike,
  SourceLoc,
} from './max-lines-per-function-source.js';
import {
  commentOnlyLineNumbers,
  countLines,
  headLoc,
  locOf,
} from './max-lines-per-function-source.js';
import {isComponentFunction} from './react-component-detection.js';
import type {AstNode} from './react-component-detection.js';

/**
 * The `max-lines-per-function` plugin — a hand-written rule for
 * this package (issue #97). It replaces the core rule of the
 * same name, which has no option to exempt React components: a
 * component's length is driven by its JSX markup, not by logic
 * complexity, so components are skipped entirely while every
 * other function keeps the core rule's identical limit and
 * counting (see the README for the full parity contract).
 */

type ReportDescriptor = {
  data: {lineCount: string; maxLines: string; name: string};
  loc: SourceLoc;
  messageId: string;
  node: AstNode;
};

type RuleContext = {report: (descriptor: ReportDescriptor) => void};

type ProcessDeps = {
  commentOnlyLines: Set<number> | null;
  iifes: boolean;
  lines: string[];
  max: number;
  skipBlankLines: boolean;
  sourceCode: SourceCodeLike;
};

function processFunction(
  context: RuleContext,
  deps: ProcessDeps,
  funcNode: AstNode,
): void {
  if (isComponentFunction(funcNode)) return;
  const parent = funcNode.parent;
  const node = isEmbedded(funcNode) && parent ? parent : funcNode;
  if (!deps.iifes && isIIFE(node)) return;
  const nodeLoc = locOf(node);
  if (!nodeLoc) return;
  const lineCount = countLines(nodeLoc, deps);
  if (lineCount <= deps.max) return;
  const rawName = functionName(funcNode);
  const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  context.report({
    node,
    loc: headLoc(deps.sourceCode, funcNode),
    messageId: 'exceed',
    data: {
      lineCount: String(lineCount),
      maxLines: String(deps.max),
      name,
    },
  });
}

const maxLinesPerFunctionPlugin: ESLint.Plugin = {
  rules: {
    'max-lines-per-function': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'Enforce a maximum number of lines of code in a function, exempting React components',
        },
        messages: {
          exceed:
            '{{name}} has too many lines ({{lineCount}}). Maximum allowed is {{maxLines}}.',
        },
        schema: [
          {
            oneOf: [
              {
                type: 'object',
                properties: {
                  IIFEs: {type: 'boolean'},
                  max: {type: 'integer', minimum: 0},
                  skipBlankLines: {type: 'boolean'},
                  skipComments: {type: 'boolean'},
                },
                additionalProperties: false,
              },
              {type: 'integer', minimum: 1},
            ],
          },
        ],
      },
      create(context) {
        const options = parseOptions(context.options[0]);
        const sourceCode = context.sourceCode as unknown as SourceCodeLike;
        const deps: ProcessDeps = {
          commentOnlyLines: options.skipComments
            ? commentOnlyLineNumbers(sourceCode)
            : null,
          iifes: options.IIFEs,
          lines: sourceCode.lines,
          max: options.max,
          skipBlankLines: options.skipBlankLines,
          sourceCode,
        };
        const handler = (node: AstNode) => {
          processFunction(context, deps, node);
        };
        return {
          ArrowFunctionExpression: handler,
          FunctionDeclaration: handler,
          FunctionExpression: handler,
        };
      },
    },
  },
};

export default maxLinesPerFunctionPlugin;
