import printCss from '../styles/document.css?raw';
import katexCss from 'katex/dist/katex.min.css?inline';
import highlightCss from 'highlight.js/styles/github.css?inline';

function download(data: BlobPart, type: string, filename: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function exportMarkdown(source: string) { download(source, 'text/markdown;charset=utf-8', 'document.md'); }
async function embeddedMathCss() {
  const urls = [...new Set(Array.from(katexCss.matchAll(/url\(([^)]+)\)/g), m => m[1].replace(/["']/g, '')))];
  const replacements = await Promise.all(urls.map(async url => {
    const resolved = new URL(url, document.baseURI);
    if (resolved.origin !== location.origin && resolved.protocol !== 'data:') return [url, ''] as const;
    try {
      const blob = await (await fetch(resolved)).blob();
      const data = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(blob); });
      return [url, data] as const;
    } catch { return [url, ''] as const; }
  }));
  let css = katexCss;
  for (const [url, data] of replacements) if (data) css = css.split(url).join(data);
  return css;
}
export async function exportHtml(html: string, theme: string, page: string) {
  const safeTheme = theme.replace(/[^a-z-]/g, '');
  const safePage = page.replace(/[^a-zA-Z0-9 .-]/g, '');
  const css = (html.includes('katex') ? await embeddedMathCss() : '') + highlightCss + printCss;
  download('<!doctype html><html><head><meta charset="utf-8"><title>Document</title><style>body{max-width:900px;margin:32px auto;padding:0 24px}' + css + '@page{size:' + safePage + ';margin:18mm}</style></head><body><article class="document theme-' + safeTheme + '">' + html + '</article></body></html>', 'text/html;charset=utf-8', 'document.html');
}
export async function exportDocx(html: string) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell } = await import('docx');
  const root = new DOMParser().parseFromString(html, 'text/html').body;
  const children: Array<InstanceType<typeof Paragraph> | InstanceType<typeof Table>> = [];
  const headings: Record<string, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = { H1: HeadingLevel.HEADING_1, H2: HeadingLevel.HEADING_2, H3: HeadingLevel.HEADING_3, H4: HeadingLevel.HEADING_4, H5: HeadingLevel.HEADING_5, H6: HeadingLevel.HEADING_6 };
  function runs(node: Node, bold = false, italics = false): InstanceType<typeof TextRun>[] {
    if (node.nodeType === Node.TEXT_NODE) return [new TextRun({ text: node.textContent || '', bold, italics })];
    if (!(node instanceof Element)) return [];
    if (node.tagName === 'BR') return [new TextRun({ break: 1 })];
    if (node.classList.contains('katex')) return [new TextRun(node.querySelector('annotation')?.textContent || node.textContent || '')];
    return Array.from(node.childNodes).flatMap(n => runs(n, bold || ['B','STRONG','TH'].includes(node.tagName), italics || ['I','EM'].includes(node.tagName)));
  }
  function visit(el: Element) {
    const tag = el.tagName;
    if (tag === 'TABLE') {
      const rows = Array.from(el.querySelectorAll('tr')).map(row => new TableRow({ children: Array.from(row.querySelectorAll('th,td')).map(cell => new TableCell({ children: [new Paragraph({ children: runs(cell) })] })) }));
      if (rows.length) children.push(new Table({ rows }));
    } else if (['UL','OL'].includes(tag)) {
      for (const li of Array.from(el.children)) children.push(new Paragraph({ children: runs(li), ...(tag === 'UL' ? { bullet: { level: 0 } } : {}) }));
    } else if (['DIV','SECTION','BLOCKQUOTE'].includes(tag) && !el.classList.contains('katex')) {
      if (el.children.length) Array.from(el.children).forEach(visit);
      else children.push(new Paragraph({ text: el.textContent || '' }));
    } else children.push(new Paragraph({ children: runs(el), ...(headings[tag] ? { heading: headings[tag] } : {}) }));
  }
  Array.from(root.children).forEach(visit);
  const blob = await Packer.toBlob(new Document({ sections: [{ children }] }));
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'document.docx'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

