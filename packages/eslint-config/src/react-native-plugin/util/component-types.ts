// AST nodes are handled structurally in the vendored code, so this
// alias is intentionally `any` (same as the untyped upstream source).
export type AstNode = any;

export type ComponentEntry = {
  confidence: number;
  node: AstNode;
  [key: string]: unknown;
};

export type ComponentLookup = {
  get(node: AstNode): ComponentEntry | undefined;
};
