/**
 * Typed structural access to AST nodes. Parser nodes cross rule
 * boundaries as untyped values, so plugins used to alias them to
 * `any` and every property read became an unsafe access. This
 * module is the one narrowing point: a node is a `type` string
 * plus unknown fields, and the helpers below are the only place
 * that inspects those fields, so callers work with typed shapes.
 */

export type AstNode = {
  type: string;
  parent?: AstNode | null;
  [key: string]: unknown;
};

export function isAstNode(value: unknown): value is AstNode {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    typeof value.type === 'string'
  );
}

function isUnknownArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

/** The named field as a node, when the field really holds a node. */
export function nodeChild(node: AstNode, key: string): AstNode | undefined {
  const value: unknown = node[key];
  return isAstNode(value) ? value : undefined;
}

/** The named field as a node list; non-node entries are dropped. */
export function nodeChildren(node: AstNode, key: string): AstNode[] {
  const value: unknown = node[key];
  if (!isUnknownArray(value)) return [];
  return value.filter((item): item is AstNode => isAstNode(item));
}

/** Whether the named field holds a value (not `null`/`undefined`). */
export function hasProp(node: AstNode, key: string): boolean {
  const value: unknown = node[key];
  return value !== undefined && value !== null;
}

/** The named field as-is; the caller narrows the `unknown`. */
export function unknownProp(node: AstNode, key: string): unknown {
  return node[key];
}

/** The named field as a string, when the field really holds one. */
export function stringProp(node: AstNode, key: string): string | undefined {
  const value: unknown = node[key];
  return typeof value === 'string' ? value : undefined;
}

/** The node's `name` field, when it really holds a string. */
export function nameProp(node: AstNode): string | undefined {
  return stringProp(node, 'name');
}

/** The named field as a boolean; absent or non-boolean reads false. */
export function boolProp(node: AstNode, key: string): boolean {
  const value: unknown = node[key];
  return value === true;
}

/**
 * Every direct child node, skipping `parent`: parent links point
 * back up the tree, so following them would loop forever.
 */
export function childNodes(node: AstNode): AstNode[] {
  const children: AstNode[] = [];
  for (const key of Object.keys(node)) {
    if (key === 'parent') continue;
    const value: unknown = node[key];
    if (isUnknownArray(value)) {
      children.push(
        ...value.filter((item): item is AstNode => isAstNode(item)),
      );
    } else if (isAstNode(value)) {
      children.push(value);
    }
  }
  return children;
}

/**
 * A template element's cooked text. Its `value` is a plain
 * {cooked, raw} record, not a node, so it cannot go through
 * nodeChild — it is narrowed here instead.
 */
export function cookedValue(quasi: AstNode): string | undefined {
  const value: unknown = unknownProp(quasi, 'value');
  if (typeof value !== 'object' || value === null || !('cooked' in value)) {
    return undefined;
  }
  return typeof value.cooked === 'string' ? value.cooked : undefined;
}

/** A node's source range start offset; parser nodes carry one. */
export function rangeStart(node: AstNode): number {
  const range: unknown = unknownProp(node, 'range');
  return Array.isArray(range) && typeof range[0] === 'number' ? range[0] : 0;
}

export type SourcePosition = {column: number; line: number};
export type SourceLoc = {end: SourcePosition; start: SourcePosition};

function isSourcePosition(value: unknown): value is SourcePosition {
  return (
    typeof value === 'object' &&
    value !== null &&
    'line' in value &&
    typeof value.line === 'number' &&
    'column' in value &&
    typeof value.column === 'number'
  );
}

/** A node's `loc`, narrowed from its unknown fields. */
export function nodeLoc(node: AstNode): SourceLoc | undefined {
  const loc: unknown = unknownProp(node, 'loc');
  if (typeof loc !== 'object' || loc === null) return undefined;
  const {end, start} = loc as {end?: unknown; start?: unknown};
  return isSourcePosition(start) && isSourcePosition(end)
    ? {end, start}
    : undefined;
}
