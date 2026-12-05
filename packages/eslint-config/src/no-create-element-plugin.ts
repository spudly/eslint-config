import type {ESLint} from 'eslint';

import type {RuleOptions} from './no-create-element-bindings.js';
import {
  createBindingSets,
  isAllowedFile,
} from './no-create-element-bindings.js';
import {createVisitors} from './no-create-element-visitors.js';

/**
 * The `no-create-element` rule: component code is written in
 * JSX, not built with `React.createElement` / `createElement`
 * and not invoked as a plain function. Carve-outs are the
 * `allowFiles` / `allowFunctions` options, never hard-coded
 * paths. Folded into the `react` export at 'warn'. Full
 * rationale: docs/jsx-and-create-element-rationale.md.
 */
const noCreateElementPlugin: ESLint.Plugin = {
  rules: {
    'no-create-element': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'Component code must be written in JSX: do not build React elements with React.createElement / createElement calls, and do not invoke components as plain functions.',
        },
        messages: {
          createElement:
            "Do not build React elements with '{{name}}' — write the element in JSX instead. If this call site legitimately cannot be JSX, exempt it through the rule's allowFiles / allowFunctions options.",
          directComponentCall:
            "Do not invoke the component '{{name}}' as a function — render it in JSX instead (for example, <{{name}} {...props} />). If this call site legitimately cannot be JSX, exempt it through the rule's allowFiles / allowFunctions options.",
        },
        schema: [
          {
            type: 'object',
            properties: {
              allowFiles: {type: 'array', items: {type: 'string'}},
              allowFunctions: {type: 'array', items: {type: 'string'}},
            },
            additionalProperties: false,
          },
        ],
      },
      create(context) {
        const options = (context.options[0] ?? {}) as RuleOptions;
        if (isAllowedFile(options.allowFiles ?? [], context.physicalFilename)) {
          return {};
        }
        return createVisitors({
          context,
          sets: createBindingSets(),
          allowFunctions: new Set(options.allowFunctions ?? []),
          functionStack: [],
        });
      },
    },
  },
};

export default noCreateElementPlugin;
