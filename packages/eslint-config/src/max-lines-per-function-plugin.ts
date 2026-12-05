import type {ESLint} from 'eslint';

import {boolProp, nodeChild, stringProp, unknownProp} from './ast-node.js';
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

type SourceLoc = {
  end: {column: number; line: number};
  start: {column: number; line: number};
};

type SourceToken = {loc: SourceLoc; value?: string};

type SourceCodeLike = {
  getAllComments(): SourceToken[];
  getFirstTokens(node: AstNode, count: number): SourceToken[];
  getTokenAfter(node: SourceToken): SourceToken | null;
  getTokenBefore(node: SourceToken): SourceToken | null;
  getTokensBefore(node: AstNode): SourceToken[];
  lines: string[];
};

function locOf(node: AstNode): SourceLoc | undefined {
  return node.loc as SourceLoc | undefined;
}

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
  const parent = node.parent;
  return (
    (node.type === 'FunctionExpression' ||
      node.type === 'ArrowFunctionExpression') &&
    Boolean(parent) &&
    parent?.type === 'CallExpression' &&
    nodeChild(parent, 'callee') === node
  );
}

function isEmbedded(node: AstNode): boolean {
  const parent = node.parent;
  if (!parent || node !== unknownProp(parent, 'value')) return false;
  if (parent.type === 'MethodDefinition') return true;
  if (parent.type === 'Property') {
    return (
      boolProp(parent, 'method') ||
      stringProp(parent, 'kind') === 'get' ||
      stringProp(parent, 'kind') === 'set'
    );
  }
  return false;
}

function functionName(node: AstNode): string {
  const parent = node.parent;
  const tokens: string[] = [];
  const isMethodParent =
    parent &&
    (parent.type === 'Property' ||
      parent.type === 'MethodDefinition' ||
      parent.type === 'PropertyDefinition');
  const key = parent ? nodeChild(parent, 'key') : undefined;
  if (isMethodParent && boolProp(parent, 'static')) tokens.push('static');
  if (
    isMethodParent &&
    !boolProp(parent, 'computed') &&
    key?.type === 'PrivateIdentifier'
  ) {
    tokens.push('private');
  }
  if (boolProp(node, 'async')) tokens.push('async');
  if (boolProp(node, 'generator')) tokens.push('generator');
  const nodeId = nodeChild(node, 'id');
  const nodeIdName = nodeId ? stringProp(nodeId, 'name') : undefined;
  if (isMethodParent) {
    const kind = stringProp(parent, 'kind');
    if (kind === 'constructor') return 'constructor';
    if (kind === 'get') tokens.push('getter');
    else if (kind === 'set') tokens.push('setter');
    else tokens.push('method');
    const name =
      key?.type === 'PrivateIdentifier'
        ? `#${stringProp(key, 'name') ?? ''}`
        : ((key ? stringProp(key, 'name') : undefined) ??
          (key ? stringProp(key, 'value') : undefined));
    if (name) tokens.push(`'${name}'`);
    else if (nodeIdName) tokens.push(`'${nodeIdName}'`);
    return tokens.join(' ');
  }
  if (node.type === 'ArrowFunctionExpression') tokens.push('arrow');
  tokens.push('function');
  if (nodeIdName) tokens.push(`'${nodeIdName}'`);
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
        const sourceCode = context.sourceCode as unknown as SourceCodeLike;
        const lines = sourceCode.lines ?? [];
        const commentOnlyLines = options.skipComments
          ? commentOnlyLineNumbers(sourceCode)
          : null;

        function commentOnlyLineNumbers(code: SourceCodeLike): Set<number> {
          const result = new Set<number>();
          for (const comment of code.getAllComments()) {
            const tokenBefore = code.getTokenBefore(comment);
            const tokenAfter = code.getTokenAfter(comment);
            let start = comment.loc.start.line;
            let end = comment.loc.end.line;
            if (tokenBefore && tokenBefore.loc.end.line === start) start++;
            if (tokenAfter && tokenAfter.loc.start.line === end) end--;
            for (let line = start; line <= end; line++) result.add(line);
          }
          return result;
        }

        function headLoc(funcNode: AstNode) {
          const parent = funcNode.parent;
          const funcLoc = locOf(funcNode);
          const openingParen = sourceCode
            .getFirstTokens(funcNode, 20)
            .find(token => token.value === '(');
          const parenStart = openingParen?.loc.start ??
            funcLoc?.start ?? {column: 0, line: 0};
          const parentLoc = parent ? locOf(parent) : undefined;
          if (
            parent &&
            parentLoc &&
            (parent.type === 'Property' || parent.type === 'MethodDefinition')
          ) {
            return {start: parentLoc.start, end: parenStart};
          }
          if (funcNode.type === 'ArrowFunctionExpression') {
            const body = nodeChild(funcNode, 'body');
            const arrow = (body ? sourceCode.getTokensBefore(body) : [])
              .filter(token => token.value === '=>')
              .at(-1);
            if (arrow) return {start: arrow.loc.start, end: arrow.loc.end};
          }
          return {start: funcLoc?.start ?? parenStart, end: parenStart};
        }

        function processFunction(funcNode: AstNode) {
          if (isComponentFunction(funcNode)) return;
          const node = isEmbedded(funcNode)
            ? (funcNode.parent as AstNode)
            : funcNode;
          if (!options.IIFEs && isIIFE(node)) return;
          const nodeLoc = locOf(node);
          if (!nodeLoc) return;
          let lineCount = 0;
          for (let i = nodeLoc.start.line - 1; i < nodeLoc.end.line; ++i) {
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
