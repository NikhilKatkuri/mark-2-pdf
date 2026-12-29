'use client';

import { toSafeFilename } from '../utils/markdown';
import type { DocumentTokens, PageSize } from '../types/document';

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Lazy-load the DOCX pipeline and download a real editable Word document. */
export async function exportDocx(
  markdown: string,
  name: string,
  tokens: DocumentTokens,
  pageSize: PageSize
): Promise<void> {
  const [{ buildDocument }, { Packer }] = await Promise.all([
    import('./markdown-to-docx'),
    import('docx'),
  ]);
  const docxDocument = buildDocument(markdown, tokens, pageSize);
  const blob = await Packer.toBlob(docxDocument);
  download(blob, toSafeFilename(name, 'docx'));
}

export function exportMarkdownFile(name: string, content: string): void {
  download(
    new Blob([content], { type: 'text/markdown;charset=utf-8' }),
    toSafeFilename(name, 'md')
  );
}
