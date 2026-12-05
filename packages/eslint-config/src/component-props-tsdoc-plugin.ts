import type {ESLint} from 'eslint';

import {
  isFcAnnotation,
  isPascalCase,
  returnsJsx,
} from './react-component-detection.js';
import type {AstNode} from './react-component-detection.js';

/**
 * The `component-props-tsdoc` plugin — a hand-written rule for
 * this package (issue #95). Every property of an exported React
 * component's props type must carry a TSDoc block comment with a
 * non-empty description, so the design system's component API
 * surface is documented where it is declared.
 *
 * What counts as an EXPORTED component (syntactic detection
 * shared with `component-declaration`, see
 * `src/react-component-detection.ts`): an exported PascalCase
 * function / arrow / function expression whose own body returns
 * JSX, an exported PascalCase declarator annotated `FC<...>` /
 * `React.FC<...>`, or an exported PascalCase declarator wrapping
 * such a function in a call (`memo(...)`, `forwardRef(...)`).
 * Export is inline or through a specifier list (`export {Name}`).
 *
 * The props type is resolved syntactically, in this file only:
 *
 * - an `FC<Props>` annotation's type argument;
 * - otherwise the component function's first parameter's type
 *   annotation (the parameter may be destructured).
 *
 * The resolved type may be a named type alias or interface
 * declared in the same file, an inline object type, or an
 * intersection of those. Every `TSPropertySignature` declared
 * directly in it is checked. Documented scope decisions:
 *
 * - INHERITED PROPERTIES are not re-flagged: members arriving
 *   through an interface `extends` clause or an intersection's
 *   named-type member are checked where they are declared (in
 *   their own file, against their own component), never at each
 *   consumer. An imported props type is likewise left to its
 *   own module — the rule has no type information and does not
 *   follow imports.
 * - A TSDoc comment is a `/** ... *\/` block comment directly
 *   preceding the property. Its description is the text before
 *   the first block tag (`@...`): an empty comment, or one whose
 *   content is only tags, does not satisfy the rule.
 * - Index signatures and method signatures are not props in the
 *   documented sense and are skipped; generic components are
 *   still checked when their props type resolves syntactically
 *   (unlike `component-declaration`, nothing here depends on
 *   the `FC` form expressing the component's own generics).
 *
 * Wiring: folded into the shared `react` export (see
 * `src/component-props-tsdoc.ts`), at 'warn'.
 */

type TypeDecl = {kind: 'alias' | 'interface'; node: AstNode};

function typeArgumentsOf(node: AstNode): AstNode[] {
  const args = (node?.typeArguments ?? node?.typeParameters) as
    AstNode | undefined;
  return (args?.params ?? []) as AstNode[];
}

function referenceName(node: AstNode): string | undefined {
  const typeName = node?.typeName as AstNode;
  return typeName?.type === 'Identifier'
    ? (typeName.name as string)
    : undefined;
}

/** The description text of a TSDoc block comment, or '' if none. */
function tsdocDescription(commentValue: string): string {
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

const componentPropsTsdocPlugin: ESLint.Plugin = {
  rules: {
    'component-props-tsdoc': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            "Every property of an exported React component's props type must have a TSDoc comment with a non-empty description.",
        },
        messages: {
          missingDescription:
            "Prop '{{prop}}' of component '{{component}}' has no TSDoc description. Add a /** ... */ comment with a description above the prop in its props type.",
        },
        schema: [],
      },
      create(context) {
        const sourceCode = context.sourceCode as unknown as {
          getCommentsBefore(node: AstNode): AstNode[];
        };
        const exportedNames = new Set<string>();
        const typeDecls = new Map<string, TypeDecl>();
        const reported = new Set<number>();

        function isExported(node: AstNode, name: string): boolean {
          const parent = node.parent as AstNode;
          const grandparent = parent?.parent as AstNode | undefined;
          if (
            parent?.type === 'ExportNamedDeclaration' ||
            parent?.type === 'ExportDefaultDeclaration' ||
            grandparent?.type === 'ExportNamedDeclaration' ||
            grandparent?.type === 'ExportDefaultDeclaration'
          ) {
            return true;
          }
          return exportedNames.has(name);
        }

        function hasTsdoc(member: AstNode): boolean {
          for (const comment of sourceCode.getCommentsBefore(member)) {
            if (comment.type !== 'Block') continue;
            if (!(comment.value as string).startsWith('*')) continue;
            if (tsdocDescription(comment.value as string) !== '') {
              return true;
            }
          }
          return false;
        }

        function checkMembers(members: AstNode[], component: string) {
          for (const member of members) {
            if (member.type !== 'TSPropertySignature') continue;
            const start = (member.range as number[])[0] as number;
            if (reported.has(start) || hasTsdoc(member)) continue;
            reported.add(start);
            const key = member.key as AstNode;
            const prop =
              (key?.name as string | undefined) ??
              String(key?.value ?? 'unknown');
            context.report({
              node: member,
              messageId: 'missingDescription',
              data: {prop, component},
            });
          }
        }

        function checkType(
          typeNode: AstNode,
          component: string,
          followReference: boolean,
          seen: Set<string>,
        ) {
          if (!typeNode) return;
          if (typeNode.type === 'TSTypeLiteral') {
            checkMembers((typeNode.members ?? []) as AstNode[], component);
            return;
          }
          if (typeNode.type === 'TSIntersectionType') {
            for (const part of (typeNode.types ?? []) as AstNode[]) {
              // A named member's props are checked where that
              // type is declared, not re-flagged here.
              if (part.type === 'TSTypeReference') continue;
              checkType(part, component, false, seen);
            }
            return;
          }
          if (typeNode.type === 'TSTypeReference' && followReference) {
            const name = referenceName(typeNode);
            if (!name || seen.has(name)) return;
            seen.add(name);
            const decl = typeDecls.get(name);
            if (!decl) return; // imported: checked in its own module
            if (decl.kind === 'interface') {
              const body = decl.node.body as AstNode;
              // Interface `extends` members are inherited: the
              // body alone is what this declaration declares.
              checkMembers((body?.body ?? []) as AstNode[], component);
            } else {
              checkType(
                decl.node.typeAnnotation as AstNode,
                component,
                true,
                seen,
              );
            }
          }
        }

        function checkFunction(fn: AstNode, name: string, owner: AstNode) {
          if (!isExported(owner, name)) return;
          const first = ((fn.params ?? []) as AstNode[])[0];
          const annotation = first?.typeAnnotation as AstNode | undefined;
          const propsType = annotation?.typeAnnotation as AstNode;
          if (propsType) checkType(propsType, name, true, new Set());
        }

        function checkFunctionDeclaration(node: AstNode) {
          const name = node.id?.name as string | undefined;
          if (!name || !isPascalCase(name)) return;
          if (!returnsJsx(node)) return;
          checkFunction(node, name, node);
        }

        function checkDeclarator(node: AstNode) {
          const {id, init} = node as {id: AstNode; init: AstNode};
          if (id?.type !== 'Identifier' || !init) return;
          const name = id.name as string;
          if (!isPascalCase(name)) return;
          const annotation = id.typeAnnotation as AstNode | undefined;
          if (annotation && isFcAnnotation(annotation)) {
            if (!isExported(node, name)) return;
            const typeNode = annotation.typeAnnotation as AstNode;
            const propsType = typeArgumentsOf(typeNode)[0];
            if (propsType) checkType(propsType, name, true, new Set());
            return;
          }
          if (
            init.type === 'ArrowFunctionExpression' ||
            init.type === 'FunctionExpression'
          ) {
            if (!returnsJsx(init)) return;
            checkFunction(init, name, node);
            return;
          }
          if (init.type === 'CallExpression') {
            const wrapped = ((init.arguments ?? []) as AstNode[]).find(
              arg =>
                arg.type === 'ArrowFunctionExpression' ||
                arg.type === 'FunctionExpression',
            );
            if (!wrapped || !returnsJsx(wrapped)) return;
            checkFunction(wrapped, name, node);
          }
        }

        return {
          Program(node: AstNode) {
            for (const statement of node.body as AstNode[]) {
              const decl =
                statement.type === 'ExportNamedDeclaration' &&
                statement.declaration
                  ? (statement.declaration as AstNode)
                  : statement;
              if (decl.type === 'TSTypeAliasDeclaration') {
                typeDecls.set(decl.id.name as string, {
                  kind: 'alias',
                  node: decl,
                });
              } else if (decl.type === 'TSInterfaceDeclaration') {
                typeDecls.set(decl.id.name as string, {
                  kind: 'interface',
                  node: decl,
                });
              }
              if (statement.type !== 'ExportNamedDeclaration') continue;
              for (const specifier of (statement.specifiers ??
                []) as AstNode[]) {
                const local = specifier.local?.name as string | undefined;
                if (local) exportedNames.add(local);
              }
            }
          },
          FunctionDeclaration: checkFunctionDeclaration,
          VariableDeclarator: checkDeclarator,
        };
      },
    },
  },
};

export default componentPropsTsdocPlugin;
