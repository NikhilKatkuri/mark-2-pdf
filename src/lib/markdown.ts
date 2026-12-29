import MarkdownIt from 'markdown-it';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/common';
import katex from 'katex';
// Plugins do not publish TypeScript declarations.
import footnote from 'markdown-it-footnote';
import taskLists from 'markdown-it-task-lists';

const md = new MarkdownIt({
  html: false, linkify: true, typographer: false,
  highlight(code, lang) {
    if (lang === 'mermaid') return '';
    try { if (lang && hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value; } catch { /* plain code */ }
    return '';
  }
}).use(footnote).use(taskLists, { enabled: false });
const escape = md.utils.escapeHtml;
const math = (s: string, display: boolean) => {
  try { return katex.renderToString(s, { displayMode: display, throwOnError: false, trust: false, output: 'htmlAndMathml' }); }
  catch { return escape(s); }
};
md.inline.ruler.before('escape', 'math_inline', (state, silent) => {
  const start = state.pos;
  if (state.src[start] !== '$' || state.src[start + 1] === '$') return false;
  const end = state.src.indexOf('$', start + 1);
  if (end <= start + 1 || state.src.slice(start + 1, end).includes('\n')) return false;
  if (!silent) { const token = state.push('math_inline', '', 0); token.content = state.src.slice(start + 1, end); }
  state.pos = end + 1; return true;
});
md.renderer.rules.math_inline = (tokens, idx) => math(tokens[idx].content, false);
md.block.ruler.before('fence', 'math_block', (state, start, end, silent) => {
  const line = (n: number) => state.src.slice(state.bMarks[n] + state.tShift[n], state.eMarks[n]);
  const first = line(start);
  if (!first.startsWith('$$')) return false;
  let content = first.slice(2), next = start + 1;
  if (content.endsWith('$$')) content = content.slice(0, -2);
  else {
    let found = false;
    for (; next < end; next++) { const l = line(next); if (l.includes('$$')) { content += '\n' + l.split('$$')[0]; next++; found = true; break; } content += '\n' + l; }
    if (!found) return false;
  }
  if (silent) return true;
  const token = state.push('math_block', '', 0); token.content = content.trim(); token.map = [start, next]; state.line = next; return true;
});
md.renderer.rules.math_block = (tokens, idx) => math(tokens[idx].content, true);
const fence = md.renderer.rules.fence!;
md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  if (tokens[idx].info.trim().split(/\s+/)[0] === 'mermaid') return '<div class="diagram" data-source="' + encodeURIComponent(tokens[idx].content) + '"><pre>' + escape(tokens[idx].content) + '</pre></div>';
  return fence(tokens, idx, options, env, self);
};
// Remote images can disclose a document's contents. Keep image references as text.
md.renderer.rules.image = (tokens, idx) => '<span class="image-alt">[Image: ' + escape(tokens[idx].content || 'image') + ']</span>';
export function renderMarkdown(source: string): string {
  return DOMPurify.sanitize(md.render(source), { USE_PROFILES: { html: true, mathMl: true, svg: true }, ADD_ATTR: ['data-source'] });
}
let diagramId = 0;
export async function renderDiagrams(container: HTMLElement, cancelled: () => boolean) {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('.diagram[data-source]'));
  if (!nodes.length) return;
  const { default: mermaid } = await import('mermaid');
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'neutral', suppressErrorRendering: true });
  for (const node of nodes) {
    if (cancelled()) return;
    try {
      const { svg } = await mermaid.render('md-diagram-' + ++diagramId, decodeURIComponent(node.dataset.source || ''));
      if (!cancelled()) node.innerHTML = DOMPurify.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } });
    } catch { if (!cancelled()) node.classList.add('diagram-error'); }
  }
}
