import type {Rule} from 'eslint';

import type {AstNode} from './component-types.js';
import type {ComponentUtils} from './component-utils.js';

type ComponentSink = {
  add(node: AstNode, confidence: number): void;
};

// Detection visitors are keyed by node type and all take the
// structural AstNode; ESLint's RuleListener types each key with
// its concrete ESTree node, so instruction sets are built in this
// structural shape and converted at the RuleListener boundary
// (the same boundary-crossing pattern as component-utils'
// toEslintNode).
type NodeVisitor = (node: AstNode) => void;
type Instructions = Record<string, NodeVisitor>;

function toInstructions(listener: Rule.RuleListener): Instructions {
  return listener as unknown as Instructions;
}

function toRuleListener(instructions: Instructions): Rule.RuleListener {
  return instructions as unknown as Rule.RuleListener;
}

function addParentComponent(
  utils: ComponentUtils,
  components: ComponentSink,
  node: AstNode,
  confidence: number,
): AstNode | null {
  const componentNode = utils.getParentComponent(node);
  if (!componentNode) {
    return null;
  }
  components.add(componentNode, confidence);
  return componentNode;
}

function classInstructions(
  utils: ComponentUtils,
  components: ComponentSink,
): Instructions {
  return {
    ClassDeclaration(node: AstNode) {
      if (!utils.isES6Component(node)) return;
      components.add(node, 2);
    },
    ClassProperty(node: AstNode) {
      addParentComponent(utils, components, node, 2);
    },
    ObjectExpression(node: AstNode) {
      if (!utils.isES5Component(node)) return;
      components.add(node, 2);
    },
  };
}

function functionInstructions(
  utils: ComponentUtils,
  components: ComponentSink,
): Instructions {
  return {
    ArrowFunctionExpression(node: AstNode) {
      const componentNode = utils.getParentComponent(node);
      if (!componentNode) return;
      if (componentNode.expression && utils.isReturningJSX(componentNode)) {
        components.add(componentNode, 2);
      } else {
        components.add(componentNode, 1);
      }
    },
    FunctionDeclaration(node: AstNode) {
      addParentComponent(utils, components, node, 1);
    },
    FunctionExpression(node: AstNode) {
      addParentComponent(utils, components, node, 1);
    },
  };
}

function bodyInstructions(
  utils: ComponentUtils,
  components: ComponentSink,
): Instructions {
  return {
    ReturnStatement(node: AstNode) {
      if (!utils.isReturningJSX(node)) return;
      addParentComponent(utils, components, node, 2);
    },
    ThisExpression(node: AstNode) {
      const componentNode = utils.getParentComponent(node);
      if (!componentNode?.type.includes('Function')) return;
      // A ThisExpression bans the function as a stateless component.
      components.add(componentNode, 0);
    },
  };
}

/** Component detection instructions, run alongside a rule's visitors. */
export function createDetectionInstructions(
  utils: ComponentUtils,
  components: ComponentSink,
): Rule.RuleListener {
  return toRuleListener({
    ...classInstructions(utils, components),
    ...functionInstructions(utils, components),
    ...bodyInstructions(utils, components),
  });
}

/** Run detection instructions alongside the rule's own visitors. */
export function mergeInstructions(
  detectionInstructions: Rule.RuleListener,
  ruleInstructions: Rule.RuleListener,
): Rule.RuleListener {
  const detection = toInstructions(detectionInstructions);
  const original = toInstructions(ruleInstructions);
  const updated: Instructions = {...original};
  for (const instruction of Object.keys(detection)) {
    const detectionVisitor = detection[instruction];
    const originalVisitor = original[instruction];
    updated[instruction] = (node: AstNode) => {
      if (detectionVisitor) {
        detectionVisitor(node);
      }
      if (originalVisitor) {
        originalVisitor(node);
      }
    };
  }
  return toRuleListener(updated);
}
