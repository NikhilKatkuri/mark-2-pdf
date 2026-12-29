'use client';

import type { CSSProperties, ReactNode } from 'react';
import type { PageSize } from '../../types/document';

export const PAGE_ASPECT: Record<PageSize, number> = {
  A4: Math.SQRT2,
  Letter: 11 / 8.5,
};

interface Props {
  pageSize: PageSize;
  style?: CSSProperties;
  children: ReactNode;
  articleRef?: React.Ref<HTMLElement>;
}

/** Realistic paper sheet with responsive A4 / Letter proportions. */
export function PaperPage({ pageSize, style, children, articleRef }: Props) {
  return (
    <article
      ref={articleRef}
      className={`doc-paper doc-paper-${pageSize.toLowerCase()} doc-scope`}
      style={style}
      aria-label="Document preview"
    >
      {children}
    </article>
  );
}
