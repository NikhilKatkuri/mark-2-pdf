'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { PAGE_ASPECT, PaperPage } from './PaperPage';
import { remarkFileTables } from '../../utils/file-tables';
import { safeHref, sanitizeSchema } from '../../utils/markdown';
import type { PageSize } from '../../types/document';

interface Props {
  content: string;
  cssVariables: CSSProperties;
  scopedCss: string;
  pageSize: PageSize;
  onPageCountChange?: (pages: number) => void;
}

export function DocumentPreview({
  content,
  cssVariables,
  scopedCss,
  pageSize,
  onPageCountChange,
}: Props) {
  const articleRef = useRef<HTMLElement>(null);
  const [pageHeight, setPageHeight] = useState(1123);
  const [estimatedPages, setEstimatedPages] = useState(1);

  // Read-only measurement: never mutate React-managed children of the article.
  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    let lastWidth = 0;
    const measure = () => {
      const width = article.clientWidth;
      if (width && width !== lastWidth) {
        lastWidth = width;
        const height = Math.round(width * PAGE_ASPECT[pageSize]);
        setPageHeight(height);
      }
      const pages = Math.max(1, Math.ceil(article.scrollHeight / pageHeight));
      setEstimatedPages((current) => (current === pages ? current : pages));
      onPageCountChange?.(pages);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(article);
    return () => observer.disconnect();
  }, [content, pageSize, pageHeight, onPageCountChange]);

  const style = {
    ...cssVariables,
    '--doc-page-height': `${pageHeight}px`,
  } as CSSProperties;

  const guides = Array.from({ length: Math.max(0, estimatedPages - 1) }, (_, i) => i + 1);

  return (
    <PaperPage pageSize={pageSize} style={style} articleRef={articleRef}>
      {scopedCss ? <style>{scopedCss}</style> : null}
      <div className="doc-page-guides" aria-hidden="true">
        {guides.map((page) => (
          <span key={page} style={{ top: `${page * pageHeight - 18}px` }}>
            Page {page + 1}
          </span>
        ))}
      </div>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkFileTables]}
        rehypePlugins={[[rehypeSanitize, sanitizeSchema]]}
        components={{
          table({ node: _node, children, ...props }) {
            return (
              <div className="doc-table-scroll" role="region" aria-label="Document table" tabIndex={0}>
                <table {...props}>{children}</table>
              </div>
            );
          },
          a({ node: _node, href, children, ...props }) {
            const safe = safeHref(href);
            const external = /^https?:/i.test(safe);
            return (
              <a
                {...props}
                href={safe}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
              >
                {children}
              </a>
            );
          },
          img({ node: _node, src, alt, ...props }) {
            const safe = typeof src === 'string' ? safeHref(src) : '#';
            if (safe === '#') {
              return (
                <span className="doc-image-blocked">
                  [Image: {alt || 'blocked source'}]
                </span>
              );
            }
            // eslint-disable-next-line @next/next/no-img-element
            return <img {...props} src={safe} alt={alt || ''} loading="lazy" />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </PaperPage>
  );
}
