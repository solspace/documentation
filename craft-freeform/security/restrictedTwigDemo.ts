export type TwigWarning = {
  kind: 'Variable' | 'Function' | 'Filter' | 'Tag';
  name: string;
  start: number;
  end: number;
};

// These lists mirror the restricted notification template rules in Freeform's
// FormTemplateTwig policy and TwigDiagnostics. The demo inspects source text.
const filters = new Set([
  'abs', 'capitalize', 'date', 'default', 'e', 'escape', 'first', 'join', 'keys',
  'last', 'length', 'lower', 'nl2br', 'number_format', 'replace', 'round', 'slice',
  'striptags', 'title', 'trim', 'upper', 'url_encode',
]);
const tags = new Set(['apply', 'else', 'elseif', 'endapply', 'endfor', 'endif', 'endset', 'endwith', 'for', 'if', 'set', 'with']);
const craftGlobals = new Set([
  'craft', 'currentSite', 'currentUser', 'primarySite', 'siteName', 'siteUrl',
  'systemName', 'view', 'devMode', 'loginUrl', 'logoutUrl', 'now', 'today', 'general',
]);
const operators = new Set(['and', 'or', 'not', 'in', 'matches', 'as', 'by']);
const identifier = /^[a-z_]\w*$/i;

export function inspectRestrictedTwig(source: string): TwigWarning[] {
  const warnings: TwigWarning[] = [];

  // Skip comments and keep quoted strings together, even if they contain Twig delimiters.
  const blocks = /\{#[\s\S]*?#\}|\{\{((?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^"'])*?)\}\}|\{%((?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^"'])*?)%\}/g;
  for (const block of source.matchAll(blocks)) {
    const [, expression, statement] = block;
    const body = expression ?? statement;
    if (body === undefined) continue;

    const start = block.index;
    const end = start + block[0].length;
    const add = (kind: TwigWarning['kind'], name: string) => {
      warnings.push({ kind, name, start, end });
    };

    const tokens = body.replace(/^[-~]/, '').match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[a-z_]\w*|[^\s]/gi) ?? [];
    if (statement !== undefined) {
      const tag = tokens.shift();
      if (tag && identifier.test(tag) && !tags.has(tag)) add('Tag', tag);
    }

    tokens.forEach((name, index) => {
      const previous = tokens[index - 1];
      if (!identifier.test(name) || previous === '.') return;

      const next = tokens[index + 1];
      const testName = previous === 'is' || (previous === 'not' && tokens[index - 2] === 'is');
      if (previous === '|') {
        if (!filters.has(name)) add('Filter', name);
      } else if (next === '(' && !operators.has(name) && !testName) {
        add('Function', name);
      } else if (craftGlobals.has(name) && next !== '=') {
        add('Variable', name);
      }
    });
  }

  return warnings;
}
