import type {AstNode as SharedAstNode} from './react-component-detection.js';

/**
 * Binding sets and small helpers for the `no-create-element`
 * rule; see docs/jsx-and-create-element-rationale.md.
 */

// AST nodes are handled structurally, as in the other plugins.
export type AstNode = SharedAstNode;

export type RuleOptions = {
  allowFiles?: string[];
  allowFunctions?: string[];
};

export type BindingSets = {
  reactObjects: Set<string>;
  createElementFns: Set<string>;
  shadowed: Set<string>;
  importedComponents: Set<string>;
  localComponents: Set<string>;
};

export function createBindingSets(): BindingSets {
  return {
    reactObjects: new Set<string>(),
    createElementFns: new Set<string>(),
    shadowed: new Set<string>(),
    importedComponents: new Set<string>(),
    localComponents: new Set<string>(),
  };
}

/** Convert a small glob (`**`, `*`, `?`) into an anchored RegExp. */
export function globToRegExp(glob: string): RegExp {
  let pattern = '';
  for (let i = 0; i < glob.length; i++) {
    const char = glob[i] as string;
    if (char === '*') {
      if (glob[i + 1] === '*') {
        // `**/` matches any leading segments (or none).
        pattern += glob[i + 2] === '/' ? '(?:.*/)?' : '.*';
        i += glob[i + 2] === '/' ? 2 : 1;
      } else {
        pattern += '[^/]*';
      }
    } else if (char === '?') {
      pattern += '[^/]';
    } else {
      pattern += char.replaceAll(/[.+^${}()|[\]\\]/gu, String.raw`\$&`);
    }
  }
  return new RegExp(`^${pattern}$`, 'u');
}

/** True when the file is exempt under the `allowFiles` globs. */
export function isAllowedFile(
  allowFiles: string[],
  physicalFilename: string,
): boolean {
  if (allowFiles.length === 0) return false;
  const filename = physicalFilename.replaceAll('\\', '/');
  // Absolute filenames: also try patterns at a segment boundary.
  const patterns = allowFiles.flatMap(glob =>
    glob.startsWith('**') ? [glob] : [glob, `**/${glob}`],
  );
  return patterns.some(glob => globToRegExp(glob).test(filename));
}

/** The module source of a static require() call, if it is one. */
export function requireSource(node: AstNode): string | undefined {
  if (
    node?.type === 'CallExpression' &&
    node.callee.type === 'Identifier' &&
    node.callee.name === 'require' &&
    node.arguments[0]?.type === 'Literal'
  ) {
    return node.arguments[0].value as string;
  }
  return undefined;
}

/** The property name a member expression accesses, if static. */
export function memberPropertyName(node: AstNode): string | undefined {
  if (node.computed) {
    return node.property.type === 'Literal'
      ? (node.property.value as string)
      : undefined;
  }
  return node.property.type === 'Identifier'
    ? (node.property.name as string)
    : undefined;
}
