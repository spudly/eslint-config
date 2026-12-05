/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 * StyleSheet collection and AST helpers, split across the
 * stylesheet-declarations / -references / -collection modules and
 * composed here as `astHelpers` so import sites are unchanged.
 */
import type {AstNode, StyleExpression} from './stylesheet-context.js';
import {collectionHelpers} from './stylesheet-collection.js';
import {declarationHelpers} from './stylesheet-declarations.js';
import {referenceHelpers} from './stylesheet-references.js';

/** StyleSheets represents the StyleSheets found in the source code. */
export class StyleSheets {
  private styleSheets: Record<string, AstNode[]> = {};
  private colorLiterals: StyleExpression[] | undefined;
  private objectExpressions: StyleExpression[] | undefined;

  /** Add a StyleSheet to the collections. */
  add(styleSheetName: string, properties: AstNode[]): void {
    this.styleSheets[styleSheetName] = properties;
  }

  /** Mark a rule as used by removing it from its StyleSheet. */
  markAsUsed(fullyQualifiedName: string): void {
    const nameSplit = fullyQualifiedName.split('.');
    const styleSheetName = nameSplit[0] as string;
    const styleSheetProperty = nameSplit[1];

    if (this.styleSheets[styleSheetName]) {
      this.styleSheets[styleSheetName] = this.styleSheets[
        styleSheetName
      ].filter(property => property.key.name !== styleSheetProperty);
    }
  }

  /** Return all collected StyleSheets and their unmarked rules. */
  getUnusedReferences(): Record<string, AstNode[]> {
    return this.styleSheets;
  }

  /** Add expressions that contain color literals. */
  addColorLiterals(expressions: StyleExpression[]): void {
    if (!this.colorLiterals) {
      this.colorLiterals = [];
    }
    this.colorLiterals = this.colorLiterals.concat(expressions);
  }

  /** Return collected color literal expressions. */
  getColorLiterals(): StyleExpression[] | undefined {
    return this.colorLiterals;
  }

  /** Add inline style expressions. */
  addObjectExpressions(expressions: StyleExpression[]): void {
    if (!this.objectExpressions) {
      this.objectExpressions = [];
    }
    this.objectExpressions = this.objectExpressions.concat(expressions);
  }

  /** Return collected inline style expressions. */
  getObjectExpressions(): StyleExpression[] | undefined {
    return this.objectExpressions;
  }
}

export const astHelpers = {
  ...declarationHelpers,
  ...referenceHelpers,
  ...collectionHelpers,
};
