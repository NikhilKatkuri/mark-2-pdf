import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TOKENS,
  THEME_PRESETS,
  resolveTokens,
  scopeCustomCss,
  tokensToCssVariables,
} from '../src/features/docs/themes/tokens.ts';

test('resolves default -> theme -> override precedence', () => {
  const academic = resolveTokens('academic', {});
  assert.equal(academic.fontFamily, THEME_PRESETS.academic.tokens.fontFamily);
  assert.equal(academic.bg, DEFAULT_TOKENS.bg);

  const custom = resolveTokens('academic', { link: '#ff0000', fontSize: 14 });
  assert.equal(custom.link, '#ff0000');
  assert.equal(custom.fontSize, 14);
  assert.equal(custom.fontFamily, THEME_PRESETS.academic.tokens.fontFamily);
});

test('overrides survive theme switching', () => {
  const overrides = { bg: '#fafafa', headingWeight: 800 };
  const modern = resolveTokens('modern', overrides);
  const elegant = resolveTokens('elegant', overrides);
  assert.equal(modern.bg, '#fafafa');
  assert.equal(elegant.bg, '#fafafa');
  assert.equal(elegant.headingWeight, 800);
  assert.notEqual(modern.fontFamily, elegant.fontFamily);
});

test('every preset defines a complete token set', () => {
  for (const preset of Object.values(THEME_PRESETS)) {
    const resolved = resolveTokens(preset.id);
    for (const key of Object.keys(DEFAULT_TOKENS)) {
      assert.ok(resolved[key] !== undefined, `${preset.id} missing ${key}`);
    }
  }
});

test('maps tokens to CSS custom properties for both page sizes', () => {
  const vars = tokensToCssVariables(resolveTokens('modern', { pagePadding: 22 }), 'Letter');
  assert.equal(vars['--doc-bg'], '#ffffff');
  assert.equal(vars['--doc-page-padding'], '22mm');
  assert.equal(vars['--doc-page-width'], '215.9mm');
  assert.match(vars['--doc-h1-size'], /^[\d.]+em$/);
  assert.equal(
    tokensToCssVariables(DEFAULT_TOKENS, 'A4')['--doc-page-width'],
    '210mm'
  );
});

test('scopes custom CSS to .doc-scope and strips escape vectors', () => {
  const css = scopeCustomCss(`
    @import url('https://evil.example/x.css');
    body { background: red; }
    h1, p { color: blue; }
    @media print { .note { color: green; } }
    @keyframes pulse { from { opacity: 0; } }
  `);
  assert.ok(!css.includes('@import'));
  assert.ok(!css.includes('body {'));
  assert.ok(!css.includes('@keyframes'));
  assert.ok(css.includes('.doc-scope h1, .doc-scope p'));
  assert.ok(css.includes('@media print'));
  assert.ok(css.includes('.doc-scope .note'));
});

test('blocks url() and script-like content in custom CSS', () => {
  const css = scopeCustomCss(`a { background: url(javascript:alert(1)); } </style><script>x()</script>`);
  assert.ok(!css.includes('url('));
  assert.ok(!css.includes('</style>'));
  assert.ok(!css.includes('<script>'));
});
