import {nodeChild} from './ast-node.js';
import type {AstNode} from './react-component-detection.js';

export type SourceLoc = {
  end: {column: number; line: number};
  start: {column: number; line: number};
};

export type SourceToken = {loc: SourceLoc; value?: string};

export type SourceCodeLike = {
  getAllComments(): SourceToken[];
  getFirstTokens(node: AstNode, count: number): SourceToken[];
  getTokenAfter(node: SourceToken): SourceToken | null;
  getTokenBefore(node: SourceToken): SourceToken | null;
  getTokensBefore(node: AstNode): SourceToken[];
  lines: string[];
};

export function locOf(node: AstNode): SourceLoc | undefined {
  return node.loc as SourceLoc | undefined;
}

export function commentOnlyLineNumbers(code: SourceCodeLike): Set<number> {
  const result = new Set<number>();
  for (const comment of code.getAllComments()) {
    const tokenBefore = code.getTokenBefore(comment);
    const tokenAfter = code.getTokenAfter(comment);
    let start = comment.loc.start.line;
    let end = comment.loc.end.line;
    if (tokenBefore?.loc.end.line === start) start++;
    if (tokenAfter?.loc.start.line === end) end--;
    for (let line = start; line <= end; line++) result.add(line);
  }
  return result;
}

export function headLoc(
  sourceCode: SourceCodeLike,
  funcNode: AstNode,
): SourceLoc {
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
    const arrow = body
      ? lastArrowToken(sourceCode.getTokensBefore(body))
      : undefined;
    if (arrow) return {start: arrow.loc.start, end: arrow.loc.end};
  }
  return {start: funcLoc?.start ?? parenStart, end: parenStart};
}

type CountDeps = {
  commentOnlyLines: Set<number> | null;
  lines: string[];
  skipBlankLines: boolean;
};

export function countLines(loc: SourceLoc, deps: CountDeps): number {
  let lineCount = 0;
  for (let i = loc.start.line - 1; i < loc.end.line; ++i) {
    if (deps.commentOnlyLines?.has(i + 1)) continue;
    if (deps.skipBlankLines && /^\s*$/u.test(deps.lines[i] ?? '')) continue;
    lineCount++;
  }
  return lineCount;
}

function lastArrowToken(tokens: SourceToken[]): SourceToken | undefined {
  let found: SourceToken | undefined;
  for (const token of tokens) {
    if (token.value === '=>') found = token;
  }
  return found;
}
