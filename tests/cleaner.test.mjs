import test from 'node:test';
import assert from 'node:assert/strict';
import { beautifyMarkdown, cleanMarkdown, defaultClean } from '../src/lib/cleaner.ts';

test('removes chatter, citations and invisible characters', () => {
  assert.equal(cleanMarkdown('Sure! Here is the report.\n\n### Report\nText【1】\u200B\n\nLet me know if you need more.' ).trim(), '# Report\nText');
});
test('normalizes math delimiters', () => {
  assert.equal(cleanMarkdown('\\(x+1\\) and \\[x^2\\]'), '$x+1$ and $$x^2$$');
});
test('preserves code contents', () => {
  const input = '### Heading\n\n```text\n### Code\n【1】 \\(x\\)\n```\n\n`【2】`';
  const output = cleanMarkdown(input);
  assert.ok(output.startsWith('# Heading'));
  assert.ok(output.includes('### Code\n【1】 \\(x\\)'));
  assert.ok(output.includes('`【2】`'));
});
test('respects disabled cleanup options', () => {
  const input = '### Heading\nText【1】';
  assert.equal(cleanMarkdown(input, { ...defaultClean, headings: false, citations: false }), input);
});
test('preserves whitespace when pasting plain text', () => {
  assert.equal(cleanMarkdown(' word '), ' word ');
});

test('beautifies headings while preserving fenced code', () => {
  assert.equal(
    beautifyMarkdown('Intro\n# Title\nText\n\n```\n# code\nvalue\n```'),
    'Intro\n\n# Title\n\nText\n\n```\n# code\nvalue\n```'
  );
});
