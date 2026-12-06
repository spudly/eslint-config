/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 * StyleSheet collection and AST helpers, split across the
 * stylesheet-declarations / -references / -collection modules and
 * composed here as `astHelpers` so import sites are unchanged.
 * The upstream `StyleSheets` class is a plain factory here (this
 * codebase bans classes): `createStyleSheets` builds the
 * collections, so import sites construct with it instead of `new`.
 */
import {nameProp, nodeChild, type AstNode} from '../../ast-node.js';

import {collectionHelpers} from './stylesheet-collection.js';
import type {StyleExpression} from './stylesheet-context.js';
import {declarationHelpers} from './stylesheet-declarations.js';
import {referenceHelpers} from './stylesheet-references.js';

/** The StyleSheets found in the source code, with their unmarked rules. */
export type StyleSheets = {
  /** Add a StyleSheet to the collections. */
  add(styleSheetName: string, properties: AstNode[]): void;
  /** Mark a rule as used by removing it from its StyleSheet. */
  markAsUsed(fullyQualifiedName: string): void;
  /** Return all collected StyleSheets and their unmarked rules. */
  getUnusedReferences(): Record<string, AstNode[]>;
  /** Add expressions that contain color literals. */
  addColorLiterals(expressions: StyleExpression[]): void;
  /** Return collected color literal expressions. */
  getColorLiterals(): StyleExpression[] | undefined;
  /** Add inline style expressions. */
  addObjectExpressions(expressions: StyleExpression[]): void;
  /** Return collected inline style expressions. */
  getObjectExpressions(): StyleExpression[] | undefined;
};

function markAsUsedIn(
  styleSheets: Record<string, AstNode[]>,
  fullyQualifiedName: string,
): void {
  const nameSplit = fullyQualifiedName.split('.');
  const styleSheetName = nameSplit[0];
  if (styleSheetName === undefined) return;
  const styleSheetProperty = nameSplit[1];
  const styleSheet = styleSheets[styleSheetName];
  if (styleSheet) {
    styleSheets[styleSheetName] = styleSheet.filter(property => {
      const key = nodeChild(property, 'key');
      return (key ? nameProp(key) : undefined) !== styleSheetProperty;
    });
  }
}

/** Create an empty StyleSheets collection for one rule run. */
export function createStyleSheets(): StyleSheets {
  const styleSheets: Record<string, AstNode[]> = {};
  let colorLiterals: StyleExpression[] | undefined;
  let objectExpressions: StyleExpression[] | undefined;
  return {
    add: (styleSheetName, properties) => {
      styleSheets[styleSheetName] = properties;
    },
    markAsUsed: fullyQualifiedName => {
      markAsUsedIn(styleSheets, fullyQualifiedName);
    },
    getUnusedReferences: () => styleSheets,
    addColorLiterals: expressions => {
      colorLiterals ??= [];
      colorLiterals.push(...expressions);
    },
    getColorLiterals: () => colorLiterals,
    addObjectExpressions: expressions => {
      objectExpressions ??= [];
      objectExpressions.push(...expressions);
    },
    getObjectExpressions: () => objectExpressions,
  };
}

export const astHelpers = {
  ...declarationHelpers,
  ...referenceHelpers,
  ...collectionHelpers,
};
