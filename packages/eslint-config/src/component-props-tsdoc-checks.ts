import {nodeChild, nodeChildren} from './ast-node.js';
import {
  hasTsdoc,
  memberStart,
  propName,
  referenceName,
} from './component-props-tsdoc-helpers.js';
import type {
  TsdocSourceCode,
  TypeDecl,
} from './component-props-tsdoc-helpers.js';
import {isExportedDeclaration} from './react-component-detection.js';
import type {AstNode} from './react-component-detection.js';

/**
 * Type-checking logic for the `component-props-tsdoc` rule,
 * split out of `component-props-tsdoc-plugin.ts` so no file or
 * function exceeds the max-lines limits (issue #98): resolving a
 * component's props type and reporting its undocumented members.
 * The visitors that find components live in
 * `component-props-tsdoc-visitors.ts`. Behavior, reports, and
 * messages are unchanged; see the plugin file for the rule's
 * documented scope decisions.
 */

export type TsdocReportContext = {
  report(descriptor: {
    node: AstNode;
    messageId: string;
    data: {prop: string; component: string};
  }): void;
};

export type CheckerState = {
  context: TsdocReportContext;
  sourceCode: TsdocSourceCode;
  exportedNames: Set<string>;
  typeDecls: Map<string, TypeDecl>;
  reported: Set<number>;
};

export type FollowOptions = {followReference: boolean; seen: Set<string>};

export function isExported(
  state: CheckerState,
  node: AstNode,
  name: string,
): boolean {
  return isExportedDeclaration(node, name, state.exportedNames);
}

export function checkMembers(
  state: CheckerState,
  members: AstNode[],
  component: string,
) {
  for (const member of members) {
    if (member.type !== 'TSPropertySignature') continue;
    const start = memberStart(member);
    if (state.reported.has(start) || hasTsdoc(state.sourceCode, member)) {
      continue;
    }
    state.reported.add(start);
    state.context.report({
      node: member,
      messageId: 'missingDescription',
      data: {prop: propName(member), component},
    });
  }
}

function checkIntersection(
  state: CheckerState,
  typeNode: AstNode,
  component: string,
  seen: Set<string>,
) {
  for (const part of (typeNode.types ?? []) as AstNode[]) {
    // A named member's props are checked where that
    // type is declared, not re-flagged here.
    if (part.type === 'TSTypeReference') continue;
    checkType(state, part, component, {followReference: false, seen});
  }
}

function checkInterface(
  state: CheckerState,
  decl: TypeDecl,
  component: string,
) {
  const body = nodeChild(decl.node, 'body');
  // Interface `extends` members are inherited: the
  // body alone is what this declaration declares.
  checkMembers(state, body ? nodeChildren(body, 'body') : [], component);
}

function checkReference(
  state: CheckerState,
  typeNode: AstNode,
  component: string,
  seen: Set<string>,
) {
  const name = referenceName(typeNode);
  if (!name || seen.has(name)) return;
  seen.add(name);
  const decl = state.typeDecls.get(name);
  if (!decl) return; // imported: checked in its own module
  if (decl.kind === 'interface') {
    checkInterface(state, decl, component);
  } else {
    checkType(state, decl.node.typeAnnotation as AstNode, component, {
      followReference: true,
      seen,
    });
  }
}

export function checkType(
  state: CheckerState,
  typeNode: AstNode,
  component: string,
  options: FollowOptions,
) {
  if (typeNode.type === 'TSTypeLiteral') {
    checkMembers(state, (typeNode.members ?? []) as AstNode[], component);
  } else if (typeNode.type === 'TSIntersectionType') {
    checkIntersection(state, typeNode, component, options.seen);
  } else if (typeNode.type === 'TSTypeReference' && options.followReference) {
    checkReference(state, typeNode, component, options.seen);
  }
}

export function freshFollow(): FollowOptions {
  return {followReference: true, seen: new Set()};
}

export function checkFunction(
  state: CheckerState,
  fn: AstNode,
  name: string,
  owner: AstNode,
) {
  if (!isExported(state, owner, name)) return;
  const first = ((fn.params ?? []) as AstNode[])[0];
  const annotation = first ? nodeChild(first, 'typeAnnotation') : undefined;
  const propsType = annotation
    ? nodeChild(annotation, 'typeAnnotation')
    : undefined;
  if (propsType) checkType(state, propsType, name, freshFollow());
}
