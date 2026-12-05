// AST nodes are handled structurally in the vendored code; the
// typed structural AstNode from the shared ast-node module is the
// one narrowing point (the same view component-utils imports
// directly), so every consumer of this module works with typed
// nodes instead of the old local `any` alias.
import type {AstNode} from '../../ast-node.js';

export type {AstNode} from '../../ast-node.js';

export type ComponentEntry = {
  confidence: number;
  node: AstNode;
  [key: string]: unknown;
};

export type ComponentLookup = {
  get(node: AstNode): ComponentEntry | undefined;
};
