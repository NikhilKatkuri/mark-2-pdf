'use client';

import { useDocumentStore } from '../../store/document-store';

export function CustomCssEditor() {
  const customCss = useDocumentStore((s) => s.document.customCss);
  const setCustomCss = useDocumentStore((s) => s.setCustomCss);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[11px] leading-relaxed opacity-70">
        Additional CSS is scoped to <code>.doc-scope</code> (the document preview only).
        It cannot modify the application shell. <code>@import</code> and external{' '}
        <code>url()</code> are blocked.
      </p>
      <textarea
        aria-label="Custom document CSS"
        value={customCss}
        spellCheck={false}
        placeholder={'blockquote {\n  border-left-width: 3px;\n}'}
        onChange={(e) => setCustomCss(e.target.value)}
        className="inspector-css"
      />
      {customCss && (
        <button
          type="button"
          onClick={() => setCustomCss('')}
          className="inspector-reset-btn self-start"
        >
          Clear custom CSS
        </button>
      )}
    </div>
  );
}
