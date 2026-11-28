/**
 * Local ESLint rules for Vue SFCs (registered as the `local` plugin in eslint.config.ts).
 * Component types live in a sibling `Name.types.ts`, so the macros receive a type reference —
 * something `vue/require-explicit-slots` cannot resolve; `require-define-slots` replaces it.
 */
import type { ESLint, Rule } from 'eslint';

type TemplateNode = { type: string; rawName?: unknown; children?: unknown };

const typedMacros = new Set(['defineProps', 'defineEmits', 'defineSlots']);

function checkRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function checkTemplateNode(value: unknown): value is TemplateNode {
  return checkRecord(value) && typeof value['type'] === 'string';
}

function checkUsesSlot(node: unknown): boolean {
  if (!checkTemplateNode(node)) {
    return false;
  }
  if (node.type === 'VElement' && node.rawName === 'slot') {
    return true;
  }
  return Array.isArray(node.children) && node.children.some((child) => checkUsesSlot(child));
}

/** vue-eslint-parser attaches the template to the Program node. */
function getTemplateBody(context: Rule.RuleContext): unknown {
  return Reflect.get(context.sourceCode.ast, 'templateBody');
}

function getCalleeName(node: Rule.Node): string | undefined {
  return node.type === 'CallExpression' && node.callee.type === 'Identifier'
    ? node.callee.name
    : undefined;
}

/** AST type of the first type argument of a call, as the TS parser exposes it. */
function getTypeArgumentType(node: Rule.Node): string | undefined {
  const args: unknown = Reflect.get(node, 'typeArguments');
  if (!checkRecord(args) || !Array.isArray(args['params'])) {
    return undefined;
  }
  const first: unknown = Reflect.get(args['params'], 0);
  return checkRecord(first) && typeof first['type'] === 'string' ? first['type'] : undefined;
}

const requireDefineSlots: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Require `defineSlots<T>()` in components that render `<slot>`' },
    messages: { missing: 'The template renders <slot>: declare its type with defineSlots<T>().' },
    schema: [],
  },
  create(context) {
    let hasDefineSlots = false;
    return {
      CallExpression(node) {
        if (getCalleeName(node) === 'defineSlots' && getTypeArgumentType(node) !== undefined) {
          hasDefineSlots = true;
        }
      },
      'Program:exit'(node) {
        if (!hasDefineSlots && checkUsesSlot(getTemplateBody(context))) {
          context.report({ node, messageId: 'missing' });
        }
      },
    };
  },
};

const componentTypesInFile: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Keep props, emits and slots types in the component `*.types.ts`' },
    messages: {
      literal: '{{ name }}: move the type literal to a named type in the sibling Name.types.ts.',
    },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        const name = getCalleeName(node);
        if (
          name !== undefined &&
          typedMacros.has(name) &&
          getTypeArgumentType(node) === 'TSTypeLiteral'
        ) {
          context.report({ node, messageId: 'literal', data: { name } });
        }
      },
    };
  },
};

const selfClosingStyleSrc: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Attach component styles with a self-closing `<style scoped src />`' },
    messages: { open: 'Write the style block as <style scoped src="./Name.css" />.' },
    schema: [],
  },
  create(context) {
    return {
      Program(node) {
        if (/<style[^>]*\ssrc="[^"]*"\s*>\s*<\/style>/u.test(context.sourceCode.text)) {
          context.report({ node, messageId: 'open' });
        }
      },
    };
  },
};

export const localPlugin: ESLint.Plugin = {
  rules: {
    'require-define-slots': requireDefineSlots,
    'component-types-in-file': componentTypesInFile,
    'self-closing-style-src': selfClosingStyleSrc,
  },
};
