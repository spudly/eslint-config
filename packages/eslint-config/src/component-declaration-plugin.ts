import type {ESLint} from 'eslint';

import {
  annotationPath,
  hasTypeParameters,
  isFcAnnotation,
  isPascalCase,
  returnsJsx,
} from './react-component-detection.js';
import type {AstNode} from './react-component-detection.js';

/**
 * Components must be const arrow functions typed `FC<Props>`:
 * `function` declarations and untyped arrows do not give a
 * component a single, checkable declaration form. Detection is
 * the heuristic in `react-component-detection.ts`; generic,
 * call-wrapped, and anonymous components are exempt.
 * Long form: docs/plugin-rationale.md.
 */

type ReportData = {name: string; annotation?: string};

type Checker = {
  report(descriptor: {
    node: AstNode;
    messageId: string;
    data: ReportData;
  }): void;
  onlyExported: boolean;
  exportedNames: Set<string>;
};

function isExported(checker: Checker, node: AstNode, name: string): boolean {
  // A function declaration's parent is the export node itself; a
  // variable declarator's parent is its VariableDeclaration,
  // whose parent is the export node.
  const parent = node.parent;
  const grandparent = parent?.parent;
  if (
    parent?.type === 'ExportNamedDeclaration' ||
    parent?.type === 'ExportDefaultDeclaration' ||
    grandparent?.type === 'ExportNamedDeclaration' ||
    grandparent?.type === 'ExportDefaultDeclaration'
  ) {
    return true;
  }
  return checker.exportedNames.has(name);
}

function collectExportedNames(node: AstNode, exportedNames: Set<string>): void {
  for (const statement of node.body as AstNode[]) {
    if (statement.type !== 'ExportNamedDeclaration') continue;
    for (const specifier of (statement.specifiers ?? []) as AstNode[]) {
      const local = specifier.local?.name as string | undefined;
      if (local) exportedNames.add(local);
    }
  }
}

function checkFunctionDeclaration(checker: Checker, node: AstNode): void {
  const name = node.id?.name as string | undefined;
  if (!name || !isPascalCase(name)) return;
  if (hasTypeParameters(node)) return; // generic: exempt
  if (!returnsJsx(node)) return;
  if (checker.onlyExported && !isExported(checker, node, name)) return;
  checker.report({node, messageId: 'functionDeclaration', data: {name}});
}

function checkFunctionExpressionDeclarator(
  checker: Checker,
  node: AstNode,
  name: string,
  init: AstNode,
): void {
  if (hasTypeParameters(init)) return; // generic: exempt
  if (!returnsJsx(init)) return;
  if (checker.onlyExported && !isExported(checker, node, name)) return;
  checker.report({node, messageId: 'functionDeclaration', data: {name}});
}

function checkArrowDeclarator(
  checker: Checker,
  node: AstNode,
  name: string,
  init: AstNode,
): void {
  if (hasTypeParameters(init)) return; // generic: exempt
  // An FC-annotated declarator is a component by declaration; any
  // other arrow declarator must return JSX to count as one.
  const annotation = (node as {id: AstNode}).id.typeAnnotation;
  const declaredComponent = annotation ? isFcAnnotation(annotation) : false;
  if (!declaredComponent && !returnsJsx(init)) return;
  if (checker.onlyExported && !isExported(checker, node, name)) return;
  if (!annotation) {
    checker.report({node, messageId: 'missingFc', data: {name}});
  } else if (!isFcAnnotation(annotation)) {
    const path = annotationPath(annotation);
    checker.report({
      node,
      messageId: 'notFc',
      data: {name, annotation: path ? path.join('.') : 'unknown'},
    });
  }
}

function checkDeclarator(checker: Checker, node: AstNode): void {
  const {id, init} = node as {id: AstNode; init: AstNode};
  if (id?.type !== 'Identifier' || !init) return;
  const name = id.name as string;
  if (!isPascalCase(name)) return;
  if (init.type === 'FunctionExpression') {
    checkFunctionExpressionDeclarator(checker, node, name, init);
    return;
  }
  // Call-wrapped (memo / forwardRef / HOC) and every other
  // initializer shape: exempt by scope decision.
  if (init.type !== 'ArrowFunctionExpression') return;
  checkArrowDeclarator(checker, node, name, init);
}

const componentDeclarationPlugin: ESLint.Plugin = {
  rules: {
    'component-declaration': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'React function components must be const arrow functions typed with FC<Props>: no function declarations for components, no untyped arrow components.',
        },
        messages: {
          functionDeclaration:
            "Component '{{name}}' must be a const arrow function typed with FC<Props> — do not declare components with 'function'. Write: export const {{name}}: FC<{{name}}Props> = (props) => { ... };",
          missingFc:
            "Component '{{name}}' must be typed with FC<Props> — an untyped arrow component is not allowed. Write: export const {{name}}: FC<{{name}}Props> = (props) => { ... };",
          notFc:
            "Component '{{name}}' must be typed with FC<Props>, not '{{annotation}}'. Write: export const {{name}}: FC<{{name}}Props> = (props) => { ... };",
        },
        schema: [
          {
            type: 'object',
            properties: {
              onlyExported: {type: 'boolean'},
            },
            additionalProperties: false,
          },
        ],
      },
      create(context) {
        const options = (context.options[0] ?? {}) as {onlyExported?: boolean};
        const onlyExported = options.onlyExported ?? false;
        // Names exported through a specifier list, collected at
        // Program so declaration order does not matter.
        const checker: Checker = {
          report: context.report.bind(context),
          onlyExported,
          exportedNames: new Set<string>(),
        };
        return {
          Program: (node: AstNode) => {
            collectExportedNames(node, checker.exportedNames);
          },
          FunctionDeclaration: (node: AstNode) => {
            checkFunctionDeclaration(checker, node);
          },
          VariableDeclarator: (node: AstNode) => {
            checkDeclarator(checker, node);
          },
        };
      },
    },
  },
};

export default componentDeclarationPlugin;
