'use client';

import { RotateCcw } from 'lucide-react';
import { useDocumentStore } from '../../store/document-store';
import { resolveTokens } from '../../themes/tokens';
import type { DocumentTokens } from '../../types/document';

const COLOR_FIELDS: { key: keyof DocumentTokens; label: string; cssVar: string }[] = [
  { key: 'bg', label: 'Document background', cssVar: '--doc-bg' },
  { key: 'text', label: 'Main text', cssVar: '--doc-text' },
  { key: 'heading', label: 'Heading text', cssVar: '--doc-heading' },
  { key: 'muted', label: 'Muted text', cssVar: '--doc-muted' },
  { key: 'link', label: 'Links', cssVar: '--doc-link' },
  { key: 'border', label: 'Borders', cssVar: '--doc-border' },
  { key: 'codeBg', label: 'Code background', cssVar: '--doc-code-bg' },
  { key: 'codeText', label: 'Code text', cssVar: '--doc-code-text' },
  { key: 'tableHeaderBg', label: 'Table header', cssVar: '--doc-table-header-bg' },
  { key: 'quoteAccent', label: 'Blockquote accent', cssVar: '--doc-quote-accent' },
  { key: 'accent', label: 'Accent color', cssVar: '--doc-accent' },
];

function isHex(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value);
}

export function ColorControls() {
  const themeId = useDocumentStore((s) => s.document.themeId);
  const overrides = useDocumentStore((s) => s.document.overrides);
  const setTokenOverride = useDocumentStore((s) => s.setTokenOverride);
  const resetToken = useDocumentStore((s) => s.resetToken);
  const tokens = resolveTokens(themeId, overrides);

  return (
    <div className="flex flex-col gap-1.5">
      {COLOR_FIELDS.map(({ key, label, cssVar }) => {
        const value = String(tokens[key]);
        const overridden = overrides[key] !== undefined;
        return (
          <div className="color-row" key={key} title={cssVar}>
            <label htmlFor={`color-${key}`} className="min-w-0 flex-1 truncate text-xs">
              {label}
              {overridden && <span className="ml-1 text-[9px] opacity-55">edited</span>}
            </label>
            <input
              id={`color-${key}`}
              type="color"
              value={isHex(value) ? value : '#000000'}
              onChange={(e) =>
                setTokenOverride(key, e.target.value as DocumentTokens[typeof key])
              }
              className="color-swatch"
              aria-label={`${label} color picker`}
            />
            <input
              type="text"
              value={value}
              spellCheck={false}
              aria-label={`${label} hex value`}
              onChange={(e) => {
                const next = e.target.value;
                if (isHex(next)) {
                  setTokenOverride(key, next as DocumentTokens[typeof key]);
                }
              }}
              className="color-hex"
            />
            {overridden && (
              <button
                type="button"
                onClick={() => resetToken(key)}
                title={`Reset ${cssVar}`}
                aria-label={`Reset ${label}`}
                className="inspector-icon-btn"
              >
                <RotateCcw size={12} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
