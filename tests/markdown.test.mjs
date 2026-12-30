import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { remarkFileTables } from '../src/features/docs/utils/file-tables.ts';
import {
  SAMPLE_README,
  extractDocumentName,
  getDocumentStats,
  safeHref,
  sanitizeSchema,
  toSafeFilename,
} from '../src/features/docs/utils/markdown.ts';

function render(source) {
  return renderToStaticMarkup(
    createElement(ReactMarkdown, {
      remarkPlugins: [remarkGfm, remarkFileTables],
      rehypePlugins: [[rehypeSanitize, sanitizeSchema]],
      components: {
        a({ node: _node, href, children, ...props }) {
          const safe = safeHref(href);
          const external = /^https?:/i.test(safe);
          return createElement(
            'a',
            {
              ...props,
              href: safe,
              target: external ? '_blank' : undefined,
              rel: external ? 'noopener noreferrer' : undefined,
            },
            children
          );
        },
      },
    }, source)
  );
}

test('renders aligned paths as cells and keeps directory indentation and literal text', () => {
  const listing = [
    '.env                 Your local private settings (create from .env.example)',
    '.env.example         Safe template',
    'server/',
    '  config/env.js      Loads settings',
    '  database/',
    '    connection.js    MongoDB connection',
    '    models.js        MongoDB collections and schemas',
    '  services/cloudinary.js\tCloudinary setup and image operations',
    '  index.js           <b>Express</b> API and routes',
  ].join('\n');
  for (const fence of ['~~~', '~~~text', '~~~plaintext']) {
    const html = render([fence, listing, '~~~'].join('\n'));
    assert.match(html, /<table class="doc-file-table">/);
    assert.match(html, /<th>Path<\/th>/);
    assert.match(html, /<th>Description<\/th>/);
    assert.equal(html.match(/<td>/g)?.length, 18);
    assert.match(html, /<td><code> {4}connection\.js<\/code><\/td>/);
    assert.match(html, /<td>Cloudinary setup and image operations<\/td>/);
    assert.match(html, /&lt;b&gt;Express&lt;\/b&gt; API and routes/);
  }
});

test('keeps actual programs, unannotated file trees and ambiguous blocks as code', () => {
  for (const block of [
    'js\na.js  // one\nb.js  // two',
    'text\nsrc/\n  one.js\n  two.js',
    '\na.js  First file\nb.js  Second file\nrun the project',
    '\nconst x = 2;\nconsole.log(x);',
  ]) {
    const html = render('~~~' + block + '\n~~~');
    assert.match(html, /<pre><code/);
    assert.doesNotMatch(html, /<table\b/);
  }
});

test('renders GFM features from the sample README', () => {
  const html = render(SAMPLE_README);
  assert.match(html, /<h1>Make 2 PDF<\/h1>/);
  assert.match(html, /<table>/);
  assert.match(html, /<blockquote>/);
  assert.match(html, /<pre><code class="language-bash">/);
  assert.match(html, /<input type="checkbox" disabled="" checked=""/);
  assert.match(html, /<a href="https:\/\/commonmark.org"/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.match(html, /<ol>/);
  assert.match(html, /<ul>/);
});

test('strips scripts, raw HTML, and unsafe URL protocols', () => {
  const html = render(
    `<script>alert('xss')</script>\n\n<img src=x onerror="alert(1)">\n\n[click](javascript:alert(1))\n\n<iframe src="https://evil.test"></iframe>\n\n\`\`\`js\nconst x = 1;\n\`\`\``
  );
  assert.ok(!html.includes('<script'));
  assert.ok(!html.includes('onerror'));
  assert.ok(!html.includes('javascript:'));
  assert.ok(!html.includes('<iframe'));
  assert.match(html, /<pre><code class="language-js">/);
});

test('validates hrefs and extracts filenames', () => {
  assert.equal(safeHref('https://example.com'), 'https://example.com');
  assert.equal(safeHref('mailto:hi@example.com'), 'mailto:hi@example.com');
  assert.equal(safeHref('#section'), '#section');
  assert.equal(safeHref('javascript:alert(1)'), '#');
  assert.equal(safeHref('data:text/html,<script>'), '#');
  assert.equal(extractDocumentName('# My: Report / 2026\nBody'), 'My Report  2026.md');
  assert.equal(extractDocumentName('no heading'), 'Untitled.md');
  assert.equal(toSafeFilename('My Report.md', 'docx'), 'My Report.docx');
});

test('computes document statistics', () => {
  const stats = getDocumentStats('one two three\nfour');
  assert.equal(stats.words, 4);
  assert.equal(stats.lines, 2);
  assert.equal(stats.characters, 18);
  assert.equal(stats.readingMinutes, 1);
});
