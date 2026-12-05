import type {Rule} from 'eslint';

import {nodeChild, nodeChildren, type AstNode} from '../../ast-node.js';
import {astHelpers} from '../util/stylesheet.js';

import {reportOutOfOrder} from './sort-styles-fix.js';

const {
  getPropertiesChunks,
  getStyleDeclarationsChunks,
  getStylePropertyIdentifier,
  isEitherShortHand,
} = astHelpers;

export type SortContext = {
  context: Rule.RuleContext;
  ignoreClassNames?: boolean;
  ignoreStyleProperties?: boolean;
  isValidOrder(a: string, b: string): boolean;
  order: string;
  sourceCode: Rule.RuleContext['sourceCode'];
};

type PairArgs = {array: AstNode[]; arrayName: string; node: AstNode};

/** Reports the pair when out of order; returns true to stop. */
function checkPair(
  ctx: SortContext,
  args: PairArgs,
  previous: AstNode,
  current: AstNode,
): boolean {
  const prevName = getStylePropertyIdentifier(previous);
  const currentName = getStylePropertyIdentifier(current);
  const oneIsShorthand =
    args.arrayName === 'style properties' &&
    isEitherShortHand(prevName, currentName);
  if (oneIsShorthand || ctx.isValidOrder(prevName, currentName)) {
    return false;
  }
  reportOutOfOrder(ctx, {
    array: args.array,
    current,
    node: args.node,
    prev: previous,
    type: args.arrayName,
  });
  return true;
}

export function checkIsSorted(
  ctx: SortContext,
  array: AstNode[],
  arrayName: string,
  node: AstNode,
): void {
  for (let i = 1; i < array.length; i += 1) {
    const previous = array[i - 1];
    const current = array[i];
    if (previous?.type !== 'Property' || current?.type !== 'Property') {
      return;
    }
    if (checkPair(ctx, {array, arrayName, node}, previous, current)) {
      return;
    }
  }
}

function checkStyleProperties(
  ctx: SortContext,
  chunks: AstNode[][],
  node: AstNode,
): void {
  for (const classDefinitions of chunks) {
    for (const classDefinition of classDefinitions) {
      const value = nodeChild(classDefinition, 'value');
      const styleProperties = value ? nodeChildren(value, 'properties') : [];
      if (styleProperties.length < 2) continue;
      for (const chunk of getPropertiesChunks(styleProperties)) {
        checkIsSorted(ctx, chunk, 'style properties', node);
      }
    }
  }
}

export function checkCallExpression(ctx: SortContext, node: AstNode): void {
  const chunks = getStyleDeclarationsChunks(node);
  if (!ctx.ignoreClassNames) {
    for (const classDefinitions of chunks) {
      checkIsSorted(ctx, classDefinitions, 'class names', node);
    }
  }
  if (ctx.ignoreStyleProperties) return;
  checkStyleProperties(ctx, chunks, node);
}
