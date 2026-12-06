import {nodeChild, rangeStart, stringProp, unknownProp} from './ast-node.js';
import type {AstNode} from './react-component-detection.js';

/**
 * Pure helpers for the `component-props-tsdoc` rule: syntactic
 * access to type arguments and references, and TSDoc comment
 * reading. Split out of `component-props-tsdoc-plugin.ts` so no
 * file or function exceeds the max-lines limits (issue #98);
 * the checking logic lives in `component-props-tsdoc-checks.ts`.
 */

export type TypeDecl = {kind: 'alias' | 'interface'; node: AstNode};

export type TsdocSourceCode = {
  getCommentsBefore(node: AstNode): AstNode[];
};

export function typeArgumentsOf(node: AstNode): AstNode[] {
  const args = (node.typeArguments ?? node.typeParameters) as
    AstNode | undefined;
  return (args?.params ?? []) as AstNode[];
}

export function referenceName(node: AstNode): string | undefined {
  const typeName = nodeChild(node, 'typeName');
  return typeName?.type === 'Identifier'
    ? stringProp(typeName, 'name')
    : undefined;
}

/** The description text of a TSDoc block comment, or '' if none. */
export function tsdocDescription(commentValue: string): string {
  // commentValue excludes the delimiters; a TSDoc comment's
  // value starts with '*'. Strip it and each line's leading '*'.
  const lines = commentValue
    .slice(1)
    .split('\n')
    .map(line => line.replace(/^\s*\*\s?/u, ''));
  const description: string[] = [];
  for (const line of lines) {
    if (line.trim().startsWith('@')) break;
    description.push(line);
  }
  return description.join(' ').trim();
}

/** Whether a member carries a TSDoc comment with a description. */
export function hasTsdoc(
  sourceCode: TsdocSourceCode,
  member: AstNode,
): boolean {
  for (const comment of sourceCode.getCommentsBefore(member)) {
    if (comment.type !== 'Block') continue;
    if (!(comment.value as string).startsWith('*')) continue;
    if (tsdocDescription(comment.value as string) !== '') return true;
  }
  return false;
}

/** The display name of a property signature's key. */
export function propName(member: AstNode): string {
  const key = nodeChild(member, 'key');
  const keyValue = key ? unknownProp(key, 'value') : undefined;
  return (
    (key ? stringProp(key, 'name') : undefined) ??
    (typeof keyValue === 'string' || typeof keyValue === 'number'
      ? String(keyValue)
      : 'unknown')
  );
}

/** A member's source offset, used to report each prop only once. */
export function memberStart(member: AstNode): number {
  return rangeStart(member);
}
