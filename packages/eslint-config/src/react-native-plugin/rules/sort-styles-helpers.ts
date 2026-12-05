import type {Rule} from 'eslint';

import {astHelpers} from '../util/stylesheet.js';

// AST nodes are handled structurally in the vendored code, so this
// alias is intentionally `any` (same as the untyped upstream source).
type AstNode = any;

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

export function sortArray(ctx: SortContext, array: AstNode[]): AstNode[] {
  return [...array].sort((a, b) => {
    const identifierA = getStylePropertyIdentifier(a);
    const identifierB = getStylePropertyIdentifier(b);
    let sortOrder = 0;
    if (isEitherShortHand(identifierA, identifierB)) {
      return a.range[0] - b.range[0];
    }
    if (identifierA < identifierB) {
      sortOrder = -1;
    } else if (identifierA > identifierB) {
      sortOrder = 1;
    }
    return sortOrder * (ctx.order === 'asc' ? 1 : -1);
  });
}

function arrayHasComments(ctx: SortContext, array: AstNode[]): boolean {
  return array
    .map(prop => [
      ...ctx.sourceCode.getCommentsBefore(prop),
      ...ctx.sourceCode.getCommentsAfter(prop),
    ])
    .reduce((hasComment, comment) => hasComment || comment.length > 0, false);
}

function buildFix(ctx: SortContext, array: AstNode[]) {
  return (fixer: Rule.RuleFixer) => {
    const sortedArray = sortArray(ctx, array);
    return array
      .map((item, i) => {
        if (item !== sortedArray[i]) {
          return fixer.replaceText(
            item,
            ctx.sourceCode.getText(sortedArray[i]),
          );
        }
        return null;
      })
      .filter(Boolean) as ReturnType<typeof fixer.replaceText>[];
  };
}

type ReportArgs = {
  array: AstNode[];
  current: AstNode;
  node: AstNode;
  prev: AstNode;
  type: string;
};

export function reportOutOfOrder(ctx: SortContext, args: ReportArgs): void {
  const {array, current, node, prev, type} = args;
  const currentName = getStylePropertyIdentifier(current);
  const prevName = getStylePropertyIdentifier(prev);
  ctx.context.report({
    fix: arrayHasComments(ctx, array) ? undefined : buildFix(ctx, array),
    loc: current.key.loc,
    message: `Expected ${type} to be in ${ctx.order}ending order. '${currentName}' should be before '${prevName}'.`,
    node,
  });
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
    if (previous.type !== 'Property' || current.type !== 'Property') {
      return;
    }
    const prevName = getStylePropertyIdentifier(previous);
    const currentName = getStylePropertyIdentifier(current);
    const oneIsShorthand =
      arrayName === 'style properties' &&
      isEitherShortHand(prevName, currentName);
    if (!oneIsShorthand && !ctx.isValidOrder(prevName, currentName)) {
      reportOutOfOrder(ctx, {
        array,
        current,
        node,
        prev: previous,
        type: arrayName,
      });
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
      const styleProperties = classDefinition.value.properties;
      if (!styleProperties || styleProperties.length < 2) {
        continue;
      }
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
