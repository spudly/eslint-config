/**
 * Ported from eslint-plugin-react 7.37.5 (MIT) — see NOTICE.
 * The `jsx-no-literals` rule bans hard-coded user-facing string
 * literals in JSX so copy flows through i18n instead. Upstream
 * has no ESLint 10 peer, so it is ported here on ESLint 10 APIs.
 * Adaptations and full rationale:
 * docs/jsx-and-create-element-rationale.md.
 */
import type {Rule} from 'eslint';

import {
  commonPropertiesSchema,
  elementOverridesSchema,
  messages,
  normalizeConfig,
} from './jsx-no-literals-config.js';
import type {RawConfig} from './jsx-no-literals-config.js';
import {createVisitors} from './jsx-no-literals-visitors.js';

const jsxNoLiteralsRule: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow usage of string literals in JSX',
      url: 'https://github.com/jsx-eslint/eslint-plugin-react/blob/master/docs/rules/jsx-no-literals.md',
    },
    messages,
    schema: [
      {
        type: 'object',
        properties: {
          elementOverrides: elementOverridesSchema,
          ...commonPropertiesSchema,
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const rawConfig: RawConfig =
      context.options.length > 0 ? (context.options[0] as RawConfig) : {};
    const config = normalizeConfig(rawConfig);
    return createVisitors({
      context,
      config,
      renamedImportMap: new Map<string, string>(),
    });
  },
};

const jsxNoLiteralsPlugin = {
  meta: {
    name: '@spudly/eslint-config (ported eslint-plugin-react jsx-no-literals)',
    version: '7.37.5',
  },
  rules: {'no-literals': jsxNoLiteralsRule},
};

export default jsxNoLiteralsPlugin;
