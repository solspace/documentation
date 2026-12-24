const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { localizeChangelogLinks } = require('../plugins/localize-changelog-links.ts');

const path = join(__dirname, '../plugins/docusaurus-github-remote-content.ts');
const source = readFileSync(path, 'utf8');
const parsed = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
const transformer = parsed.statements.find(
  node => ts.isFunctionDeclaration(node) && node.name?.text === 'transformer'
);
assert.ok(transformer);
const code = ts.transpileModule(`${transformer.getText(parsed)}; transformer;`, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;
const transformerInContext = vm.runInNewContext(code, { localizeChangelogLinks });
const transform = (content, markdown) => transformerInContext(content, markdown, 'https://docs.solspace.com/');

test('a complete changelog generates only the requested major version', () => {
  const source = `# Changelog

## Unreleased
- Pending release

## 3.3.11 - 2026-11-17
- Third major

## 2.0.2 - 2023-01-16
- Second major

## 1.8.4 - 2021-05-27
- First major
`;
  for (const version of [1, 2, 3]) {
    const result = transform({ version, meta: { title: 'Changelog' } }, source);
    assert.match(result, /^---\ntitle: Changelog\n---/);
    assert.match(result, /import ChangelogSearch from '@site\/src\/components\/docs\/ChangelogSearch'/);
    assert.match(result, /<ChangelogSearch>\n\n## /);
    assert.match(result, /<\/ChangelogSearch>\n$/);
    const headings = [...result.matchAll(/^## (\d+)\./gm)];
    assert.equal(headings.length, 1);
    assert.equal(Number(headings[0][1]), version);
    assert.doesNotMatch(result, /Unreleased|Pending release/);
    assert.match(result, /<TitleDate date="\d{4}-\d{2}-\d{2}" \/>/);
  }
});

test('prerelease dates and legacy warning labels retain their doc formatting', () => {
  const result = transform({ version: 3 }, `## 3.0.0-b.3 - 2022-10-27

> **Warning:** Upgrade carefully.
> Back up your forms first.

### Added
- Beta feature
`);
  assert.match(result, /## 3\.0\.0-b\.3<TitleDate date="2022-10-27" \/>/);
  assert.match(result, /:::warning\nUpgrade carefully\.\nBack up your forms first\.\n:::/);
  assert.match(result, /### Added\n- Beta feature/);
});

test('GitHub warnings preserve paragraph breaks', () => {
  const result = transform({ version: 5 }, `## 5.19.13 - 2026-12-24 [CRITICAL]

> [!WARNING]
> Update as soon as possible.
>
> See the [Release Notes](https://docs.solspace.com/craft/freeform/v5/setup/release-notes/).

### Security
- Fixed a security issue.
`);
  assert.ok(result.includes(
    ':::warning\nUpdate as soon as possible.\n\nSee the [Release Notes](/craft/freeform/v5/setup/release-notes/).\n:::\n\n### Security'
  ));
});

test('critical flags identify security fixes, including releases with no Security section', () => {
  const result = transform({ version: 5 }, `## 5.19.13 - 2026-12-24 [CRITICAL]

### Fixed
- The changelog marker is \`[CRITICAL]\`.

## 5.19.12 - 2026-12-22

- Regular update

## 5.18.13 [CRITICAL]

- Release without a date
`);

  assert.match(result, /import \{ Badge \} from '@site\/src\/components\/utils'/);
  assert.ok(result.includes('## 5.19.13<TitleDate date="2026-12-24" /><Badge type="critical" text="CRITICAL SECURITY FIX" />'));
  assert.ok(result.includes('## 5.19.12<TitleDate date="2026-12-22" />'));
  assert.ok(result.includes('## 5.18.13<Badge type="critical" text="CRITICAL SECURITY FIX" />\n'));
  assert.ok(result.includes('`[CRITICAL]`'));
  assert.equal((result.match(/<Badge /g) ?? []).length, 2);
  assert.doesNotMatch(transform({ version: 5 }, '## 5.19.12 - 2026-12-22'), /import \{ Badge \}/);
});

test('security entries select the appropriate critical or noncritical badge', () => {
  const result = transform({ version: 5 }, `## 5.19.13 - 2026-12-24 [CRITICAL]

### Security
- Critical fix

## 5.19.12 - 2026-12-22

### Security

Dependency updates

- Patched a library.
- Patched another library.

## 5.18.13 - 2026-12-21

### Security

### Fixed
- Fixed a validation issue.

## 5.18.12 - 2026-12-20

### Added
- Security settings.
`);

  assert.ok(result.includes('## 5.19.13<TitleDate date="2026-12-24" /><Badge type="critical" text="CRITICAL SECURITY FIX" />\n'));
  assert.ok(result.includes('## 5.19.12<TitleDate date="2026-12-22" /><Badge type="security" text="SECURITY FIXES" />\n'));
  assert.ok(result.includes('## 5.18.13<TitleDate date="2026-12-21" />\n'));
  assert.ok(result.includes('## 5.18.12<TitleDate date="2026-12-20" />\n'));
  assert.equal((result.match(/<Badge /g) ?? []).length, 2);
  assert.match(transform({ version: 5 }, '## 5.19.12\n\n### Security\n- Fix'), /import \{ Badge \}/);
});

test('changelogs localize same-origin Markdown links and preserve other URLs and code', () => {
  const lines = [
    '## 5.19.10 - 2026-12-16',
    '',
    '> [!NOTE]',
    '> See the [release notes](https://docs.solspace.com/craft/freeform/v5/setup/release-notes/?ref=changelog#v5-19-10 "Upgrade guide").',
    '',
    '- [Home](https://docs.solspace.com) and [Reference guide][docs].',
    '- <https://docs.solspace.com/guides/>',
    '- Visit https://docs.solspace.com/guides/.',
    '- [Parentheses](https://docs.solspace.com/a_(b)).',
    '',
    '[docs]: <https://docs.solspace.com/craft/freeform/?from=changelog#requirements> "Freeform docs"',
    '',
  ];
  const unchanged = [
    '[GitHub](https://github.com/solspace)',
    '[another host](https://docs.solspace.com.example.com/)',
    '[local](/already-local/)',
    '[ambiguous](https://docs.solspace.com//example.com/)',
    '[empty authority](https://docs.solspace.com//)',
    '[encoded slash](https://docs.solspace.com/&#47;example.com/)',
    '![Image](https://docs.solspace.com/asset.png)',
    '`[example](https://docs.solspace.com/example/)`',
    '```md\n[Example](https://docs.solspace.com/example/)\n```',
  ];
  const result = transform({ version: 5 }, [...lines, unchanged.join('\n\n')].join('\n'));

  assert.ok(result.includes('[release notes](/craft/freeform/v5/setup/release-notes/?ref=changelog#v5-19-10 "Upgrade guide")'));
  assert.ok(result.includes('[Home](/) and [Reference guide][docs]'));
  assert.ok(result.includes('[https://docs.solspace.com/guides/](</guides/>)'));
  assert.ok(result.includes('Visit [https://docs.solspace.com/guides/](</guides/>).'));
  assert.ok(result.includes('[docs]: </craft/freeform/?from=changelog#requirements> "Freeform docs"'));
  assert.ok(result.includes('[Parentheses](/a_(b))'));
  for (const example of unchanged) assert.ok(result.includes(example), example);
  assert.equal(localizeChangelogLinks(result, 'https://docs.solspace.com/'), result);
});
