'use client';

import type { DocumentTokens, PageSize } from '../types/document';
import { PAGE_WIDTH_MM } from '../themes/tokens';

const STYLE_ID = 'make2pdf-dynamic-page-rules';

/** Build the dynamic @page rules shared by print and PDF export. */
export function buildPageCss(
  pageSize: PageSize,
  tokens: DocumentTokens
): string {
  return `@page { size: ${pageSize}; margin: ${tokens.pagePadding}mm; }
@media print {
  .doc-scope { background: ${tokens.bg} !important; color: ${tokens.text} !important; }
  .doc-paper { width: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; box-shadow: none !important; }
  .doc-page-guides, .doc-paper::before { display: none !important; }
  .doc-heading, h1, h2, h3, h4, h5, h6 { break-after: avoid; page-break-after: avoid; }
  pre, table, blockquote, figure, tr { break-inside: avoid; page-break-inside: avoid; }
  thead { display: table-header-group; }
  pre, .doc-scope code { white-space: pre-wrap; overflow: visible; }
  .doc-scope * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}`;
}

export const PRINT_HINT =
  'In the print dialog, choose Save as PDF and enable Background graphics if you use a colored theme.';

/** Apply live @page rules and trigger browser-native vector PDF printing. */
export function exportPdf(pageSize: PageSize, tokens: DocumentTokens): void {
  if (typeof document === 'undefined') return;
  let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = buildPageCss(pageSize, tokens);
  document.documentElement.setAttribute('data-make2pdf-print', 'true');
  window.print();
  const restore = () => {
    document.documentElement.removeAttribute('data-make2pdf-print');
    window.removeEventListener('afterprint', restore);
  };
  window.addEventListener('afterprint', restore, { once: true });
  // Fallback for browsers that do not fire afterprint reliably.
  setTimeout(restore, 60_000);
}

export function describePage(pageSize: PageSize, tokens: DocumentTokens): string {
  return `${pageSize} · ${PAGE_WIDTH_MM[pageSize]}mm · ${tokens.pagePadding}mm margins`;
}
