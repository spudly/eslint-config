import type {Rule} from 'eslint';

import type {AstNode} from './component-types.js';
import type {ComponentUtils} from './component-utils.js';

type ComponentSink = {
  add(node: AstNode, confidence: number): void;
};

function addParentComponent(
  utils: ComponentUtils,
  components: ComponentSink,
  node: AstNode,
  confidence: number,
): AstNode {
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
): Rule.RuleListener {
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
): Rule.RuleListener {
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
): Rule.RuleListener {
  return {
    ReturnStatement(node: AstNode) {
      if (!utils.isReturningJSX(node)) return;
      addParentComponent(utils, components, node, 2);
    },
    ThisExpression(node: AstNode) {
      const componentNode = utils.getParentComponent(node);
      if (!componentNode || !/Function/.test(componentNode.type)) return;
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
  return {
    ...classInstructions(utils, components),
    ...functionInstructions(utils, components),
    ...bodyInstructions(utils, components),
  };
}

/** Run detection instructions alongside the rule's own visitors. */
export function mergeInstructions(
  detectionInstructions: Rule.RuleListener,
  ruleInstructions: Rule.RuleListener,
): Rule.RuleListener {
  const updated: Rule.RuleListener = {...ruleInstructions};
  for (const instruction of Object.keys(detectionInstructions)) {
    const detection = detectionInstructions[instruction];
    const original = ruleInstructions[instruction];
    updated[instruction] = (node: AstNode) => {
      if (detection) {
        (detection as (n: AstNode) => void)(node);
      }
      original ? (original as (n: AstNode) => void)(node) : undefined;
    };
  }
  return updated;
}

export type {ComponentEntry} from './component-types.js';
