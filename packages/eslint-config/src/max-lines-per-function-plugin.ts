import type {ESLint} from 'eslint';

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

type RuleOptions = {
  IIFEs?: boolean;
  max?: number;
  skipBlankLines?: boolean;
  skipComments?: boolean;
};

function parseOptions(raw: unknown): Required<RuleOptions> {
  if (typeof raw === 'number') {
    return {IIFEs: false, max: raw, skipBlankLines: false, skipComments: false};
  }
  const option = (raw ?? {}) as RuleOptions;
  return {
    IIFEs: Boolean(option.IIFEs),
    max: typeof option.max === 'number' ? option.max : 50,
    skipBlankLines: Boolean(option.skipBlankLines),
    skipComments: Boolean(option.skipComments),
  };
}

function isIIFE(node: AstNode): boolean {
  return (
    (node.type === 'FunctionExpression' ||
      node.type === 'ArrowFunctionExpression') &&
    Boolean(node.parent) &&
    node.parent.type === 'CallExpression' &&
    node.parent.callee === node
  );
}

function isEmbedded(node: AstNode): boolean {
  const parent = node.parent as AstNode | undefined;
  if (!parent || node !== parent.value) return false;
  if (parent.type === 'MethodDefinition') return true;
  if (parent.type === 'Property') {
    return (
      parent.method === true || parent.kind === 'get' || parent.kind === 'set'
    );
  }
  return false;
}

function functionName(node: AstNode): string {
  const parent = node.parent as AstNode | undefined;
  const tokens: string[] = [];
  const isMethodParent =
    parent &&
    (parent.type === 'Property' ||
      parent.type === 'MethodDefinition' ||
      parent.type === 'PropertyDefinition');
  if (isMethodParent && parent.static) tokens.push('static');
  if (
    isMethodParent &&
    !parent.computed &&
    parent.key?.type === 'PrivateIdentifier'
  ) {
    tokens.push('private');
  }
  if (node.async) tokens.push('async');
  if (node.generator) tokens.push('generator');
  if (isMethodParent) {
    if (parent.kind === 'constructor') return 'constructor';
    if (parent.kind === 'get') tokens.push('getter');
    else if (parent.kind === 'set') tokens.push('setter');
    else tokens.push('method');
    const key = parent.key as AstNode;
    const name =
      key?.type === 'PrivateIdentifier'
        ? `#${key.name as string}`
        : ((key?.name as string | undefined) ??
          (typeof key?.value === 'string' ? (key.value as string) : undefined));
    if (name) tokens.push(`'${name}'`);
    else if (node.id?.name) tokens.push(`'${node.id.name as string}'`);
    return tokens.join(' ');
  }
  if (node.type === 'ArrowFunctionExpression') tokens.push('arrow');
  tokens.push('function');
  if (node.id?.name) tokens.push(`'${node.id.name as string}'`);
  return tokens.join(' ');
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
        const sourceCode = context.sourceCode as unknown as AstNode;
        const lines = (sourceCode.lines as string[]) ?? [];
        const commentOnlyLines = options.skipComments
          ? commentOnlyLineNumbers(sourceCode)
          : null;

        function commentOnlyLineNumbers(code: AstNode): Set<number> {
          const result = new Set<number>();
          for (const comment of code.getAllComments() as AstNode[]) {
            const tokenBefore = code.getTokenBefore(comment) as AstNode | null;
            const tokenAfter = code.getTokenAfter(comment) as AstNode | null;
            let start = comment.loc.start.line as number;
            let end = comment.loc.end.line as number;
            if (tokenBefore && tokenBefore.loc.end.line === start) start++;
            if (tokenAfter && tokenAfter.loc.start.line === end) end--;
            for (let line = start; line <= end; line++) result.add(line);
          }
          return result;
        }

        function headLoc(funcNode: AstNode) {
          const parent = funcNode.parent as AstNode | undefined;
          const openingParen = (
            sourceCode.getFirstTokens(funcNode, 20) as AstNode[]
          ).find(token => token.value === '(') as AstNode | undefined;
          const parenStart = openingParen?.loc.start ?? funcNode.loc.start;
          if (
            parent &&
            (parent.type === 'Property' || parent.type === 'MethodDefinition')
          ) {
            return {start: parent.loc.start, end: parenStart};
          }
          if (funcNode.type === 'ArrowFunctionExpression') {
            const arrow = (
              sourceCode.getTokensBefore(funcNode.body) as AstNode[]
            )
              .filter(token => token.value === '=>')
              .at(-1) as AstNode | undefined;
            if (arrow) return {start: arrow.loc.start, end: arrow.loc.end};
          }
          return {start: funcNode.loc.start, end: parenStart};
        }

        function processFunction(funcNode: AstNode) {
          if (isComponentFunction(funcNode)) return;
          const node = isEmbedded(funcNode)
            ? (funcNode.parent as AstNode)
            : funcNode;
          if (!options.IIFEs && isIIFE(node)) return;
          let lineCount = 0;
          for (let i = node.loc.start.line - 1; i < node.loc.end.line; ++i) {
            if (commentOnlyLines?.has(i + 1)) continue;
            if (options.skipBlankLines && /^\s*$/u.test(lines[i] ?? '')) {
              continue;
            }
            lineCount++;
          }
          if (lineCount > options.max) {
            const rawName = functionName(funcNode);
            const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
            context.report({
              node: node as never,
              loc: headLoc(funcNode),
              messageId: 'exceed',
              data: {
                lineCount: String(lineCount),
                maxLines: String(options.max),
                name,
              },
            });
          }
        }

        return {
          ArrowFunctionExpression: processFunction,
          FunctionDeclaration: processFunction,
          FunctionExpression: processFunction,
        };
      },
    },
  },
};

export default maxLinesPerFunctionPlugin;
