import type {ESLint} from 'eslint';

import type {AstNode} from './ast-node.js';
import {
  boolProp,
  nameProp,
  nodeChild,
  nodeChildren,
  stringProp,
} from './ast-node.js';

/**
 * The `no-margin-spacing` plugin — a TypeScript port of the
 * design-system's local `design-system/no-margin-spacing` rule
 * (`eslintRules/noMarginSpacing.mjs` in spudly/design-system),
 * promoted into this shared package by issue #90 so the design
 * system, Eciperay, and Memorize can all consume it instead of the
 * rule living DS-locally. Provenance: design-system #209, from
 * Stephen's direction on design-system PR #195:
 *
 * > we need to change how we add space between items. Space between
 * > items should be controlled by the parent (via gap and padding),
 * > not by setting margin on individual elements.
 *
 * Semantics are the DS rule's, unchanged: in the files the
 * consumer's config scopes it to, the rule reports:
 *
 * - Any Tamagui margin prop set on an element: `margin`,
 *   `marginTop`, `marginBottom`, `marginLeft`, `marginRight`,
 *   `marginHorizontal`, `marginVertical`, and the logical family
 *   (`marginStart`, `marginEnd`, `marginInline*`, `marginBlock*`).
 *   The set is derived from the Tamagui style-prop table (the DS
 *   rule's `styleProps.mjs`), so it tracks Tamagui rather than
 *   being hand-curated. A `$`-token value (`marginTop="$4"`) is
 *   the same prop and is reported the same way.
 * - Any margin key inside a style object carried by a
 *   style-bearing attribute: the `style` prop's object, a
 *   media/variant object (`$gtSm={{ ... }}`), a pseudo-style
 *   object (`hoverStyle`, `pressStyle`, ...), or a spread whose
 *   visible keys include one — whether the spread is the
 *   attribute itself (`{...(cond ? { marginTop: ... } : {})}`)
 *   or nested inside the object (`style={{ ...{ marginTop: 8 } }}`).
 *   Objects the rule cannot see into (opaque spreads, variables)
 *   are not inspected — the same sight limit the no-page-styling
 *   rule documents. An inline object on a NON-style attribute
 *   (e.g. `options={{ ... }}`) is data, not styling, and is
 *   likewise not inspected. Style arrays (`style={[...]}`) and
 *   style-bearing properties nested inside a spread object
 *   (`{...{ style: { ... } }}`) ARE inspected: their visible
 *   objects are style objects in every sense that matters here.
 *
 * Deliberately NOT reported:
 *
 * - Positioning offsets (`top`, `right`, `bottom`, `left`,
 *   `inset`, ...): positioning is not inter-item spacing.
 * - `styled()` config objects and other non-JSX objects: the
 *   issue scopes the rule to style props and `style` objects.
 * - Padding and gap: those are the parent-side mechanisms this
 *   rule exists to steer code toward.
 * - `marginTrim`: it adds no margin to the element — it controls
 *   how a container trims its CHILDREN's margins, which is
 *   parent-owned spacing behavior.
 *
 * Margins that are not inter-item spacing at all — e.g. an `auto`
 * margin aligning an element inside its row — are still reported:
 * the rule is name-based and cannot judge intent. Such a line
 * carries an eslint-disable comment stating why it stays, which
 * is the explicit, in-code call-out #209 asks for instead of a
 * silent exemption.
 */

// AST nodes are handled structurally through the typed helpers
// in ast-node.ts: a node is a `type` string plus unknown fields,
// and those helpers are the narrowing point for every field read.
type RuleContext = {
  report: (descriptor: {
    node: AstNode;
    messageId: string;
    data: {name: string};
  }) => void;
};

const marginPropNames =
  'margin marginBlock marginBlockEnd marginBlockStart marginBottom ' +
  'marginEnd marginHorizontal marginInline marginInlineEnd marginInlineStart ' +
  'marginLeft marginRight marginStart marginTop marginVertical';
export const marginProps: ReadonlySet<string> = new Set(
  marginPropNames.split(' '),
);

/**
 * The statically known name of an object property, or undefined
 * when the name is computed from a runtime value. A computed
 * Literal (`["marginTop"]`) is known; a computed identifier or
 * member expression (`[style]`, `[styles.key]`) is not — the
 * identifier's spelling is a variable name, not the key.
 */
function staticPropertyKey(property: AstNode): string | undefined {
  const key = nodeChild(property, 'key');
  if (!key) return undefined;
  if (boolProp(property, 'computed')) {
    return key.type === 'Literal' ? stringProp(key, 'value') : undefined;
  }
  return nameProp(key) ?? stringProp(key, 'value');
}

function isStyleBearingAttribute(name: string): boolean {
  // Only style-bearing attributes can style the element: the
  // `style` prop, a `$`-prefixed media/variant object, or the
  // `*Style` family (hoverStyle, pressStyle, contentContainerStyle,
  // ...). An inline object on any other attribute is data, not
  // styling, so its keys are not the rule's business.
  return name === 'style' || name.startsWith('$') || name.endsWith('Style');
}

function checkObjectKeys(context: RuleContext, node: AstNode): void {
  for (const property of nodeChildren(node, 'properties')) {
    if (property.type === 'SpreadElement') {
      // A spread inside the object whose argument is visibly an
      // object (or a conditional/logical over objects) carries
      // keys the same way the object's own keys do — look inside
      // it. Opaque spreads (identifiers, calls) stay out of sight.
      checkStyleObject(context, nodeChild(property, 'argument'));
      continue;
    }
    if (property.type !== 'Property') continue;
    const key = staticPropertyKey(property);
    if (typeof key !== 'string') {
      // Computed keys (`[styles.key]`, `[someVar]`) have no
      // statically known name: the property cannot be classified
      // as a margin key or a style-bearing property, and string
      // checks must not run on a non-string.
      continue;
    }
    if (marginProps.has(key)) {
      context.report({
        node: property,
        messageId: 'marginKey',
        data: {name: key},
      });
    } else if (isStyleBearingAttribute(key)) {
      // A style-bearing property nested in the object (e.g. the
      // `style` key of a JSX spread's props object) carries a
      // style object of its own — inspect its visible keys.
      checkStyleObject(context, nodeChild(property, 'value'));
    }
  }
}

// Style arrays (`style={[base, { marginTop: 8 }]}`) are a
// supported React Native form — inspect each visible element
// the same way as a standalone style object.
function checkStyleArray(context: RuleContext, node: AstNode): void {
  for (const element of nodeChildren(node, 'elements')) {
    checkStyleObject(context, element);
  }
}

function checkLogicalStyleObject(context: RuleContext, node: AstNode): void {
  if (stringProp(node, 'operator') !== '&&') {
    checkStyleObject(context, nodeChild(node, 'left'));
  }
  checkStyleObject(context, nodeChild(node, 'right'));
}

// For LogicalExpression, `a || b` / `a ?? b` can return the
// left object, so it is inspected too; `a && b` returns `a`
// only when falsy, and an object literal never is, so a
// left-hand object is never applied there. Style arrays
// (`style={[base, { marginTop: 8 }]}`) are inspected element
// by element. Identifiers, calls, and unseen spreads stay
// silent: their keys are out of sight (the documented sight
// limit, mirroring the no-page-styling rule).
function checkStyleObject(
  context: RuleContext,
  node: AstNode | undefined,
): void {
  if (!node) return;
  switch (node.type) {
    case 'ObjectExpression': {
      checkObjectKeys(context, node);
      break;
    }
    case 'ConditionalExpression': {
      checkStyleObject(context, nodeChild(node, 'consequent'));
      checkStyleObject(context, nodeChild(node, 'alternate'));
      break;
    }
    case 'LogicalExpression': {
      checkLogicalStyleObject(context, node);
      break;
    }
    case 'SpreadElement': {
      checkStyleObject(context, nodeChild(node, 'argument'));
      break;
    }
    case 'ArrayExpression': {
      checkStyleArray(context, node);
      break;
    }
  }
}

function checkAttribute(context: RuleContext, attribute: AstNode): void {
  if (attribute.type === 'JSXSpreadAttribute') {
    checkStyleObject(context, nodeChild(attribute, 'argument'));
    return;
  }
  const nameNode = nodeChild(attribute, 'name');
  const name = nameNode ? nameProp(nameNode) : undefined;
  if (typeof name !== 'string') {
    // Namespaced attribute names (JSXNamespacedName, e.g.
    // `xlink:href`) destructure to a node, not a string — they
    // are never margin props or style-bearing attributes, so
    // there is nothing to check (and the string checks below
    // must not run on them).
    return;
  }
  if (marginProps.has(name)) {
    context.report({node: attribute, messageId: 'marginProp', data: {name}});
    return;
  }
  // A style-bearing attribute whose value is an inline object —
  // the `style` prop, a `$`-media/variant object, a pseudo-style
  // object — can carry margin keys; check the keys it visibly holds.
  const value = nodeChild(attribute, 'value');
  if (
    isStyleBearingAttribute(name) &&
    value?.type === 'JSXExpressionContainer'
  ) {
    checkStyleObject(context, nodeChild(value, 'expression'));
  }
}

const noMarginSpacingPlugin: ESLint.Plugin = {
  rules: {
    'no-margin-spacing': {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Inter-item spacing belongs to the parent (gap/padding), not to margins on individual elements: no margin props and no margin keys in style objects.',
        },
        messages: {
          marginProp:
            "'{{name}}' puts space between items on the element itself. Spacing between items belongs to the parent: use gap on the parent stack or padding on the parent container instead.",
          marginKey:
            "'{{name}}' in a style object puts space between items on the element itself. Spacing between items belongs to the parent: use gap on the parent stack or padding on the parent container instead.",
        },
        schema: [],
      },
      create(context) {
        return {
          JSXOpeningElement(node: AstNode) {
            for (const attribute of nodeChildren(node, 'attributes')) {
              checkAttribute(context, attribute);
            }
          },
        };
      },
    },
  },
};

export default noMarginSpacingPlugin;
