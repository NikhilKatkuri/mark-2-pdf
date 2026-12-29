'use client';

import { useDocumentStore } from '../../store/document-store';
import { resolveTokens } from '../../themes/tokens';
import { ControlRow, RangeControl } from './InspectorControls';
import { PAGE_SIZES } from '../../types/document';

export function LayoutControls() {
  const pageSize = useDocumentStore((s) => s.document.pageSize);
  const setPageSize = useDocumentStore((s) => s.setPageSize);
  const themeId = useDocumentStore((s) => s.document.themeId);
  const overrides = useDocumentStore((s) => s.document.overrides);
  const setTokenOverride = useDocumentStore((s) => s.setTokenOverride);
  const tokens = resolveTokens(themeId, overrides);

  return (
    <div className="flex flex-col gap-1">
      <ControlRow label="Page size" token="@page size">
        <div className="segmented" role="group" aria-label="Page size">
          {PAGE_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={pageSize === size}
              className={pageSize === size ? 'segmented-active' : ''}
              onClick={() => setPageSize(size)}
            >
              {size}
            </button>
          ))}
        </div>
      </ControlRow>
      <RangeControl
        label="Page padding"
        token="--doc-page-padding"
        value={tokens.pagePadding}
        min={0}
        max={40}
        unit="mm"
        onChange={(v) => setTokenOverride('pagePadding', v)}
      />
      <RangeControl
        label="Content width"
        token="--doc-content-width"
        value={tokens.contentWidth}
        min={420}
        max={900}
        step={10}
        unit="px"
        onChange={(v) => setTokenOverride('contentWidth', v)}
      />
      <RangeControl
        label="Paragraph spacing"
        token="--doc-paragraph-spacing"
        value={tokens.paragraphSpacing}
        min={0}
        max={32}
        unit="px"
        onChange={(v) => setTokenOverride('paragraphSpacing', v)}
      />
      <RangeControl
        label="Heading spacing"
        token="--doc-heading-spacing"
        value={tokens.headingSpacing}
        min={0}
        max={48}
        unit="px"
        onChange={(v) => setTokenOverride('headingSpacing', v)}
      />
      <RangeControl
        label="Border radius"
        token="--doc-border-radius"
        value={tokens.borderRadius}
        min={0}
        max={20}
        unit="px"
        onChange={(v) => setTokenOverride('borderRadius', v)}
      />
      <RangeControl
        label="Table cell padding"
        token="--doc-table-cell-padding"
        value={tokens.tableCellPadding}
        min={2}
        max={20}
        unit="px"
        onChange={(v) => setTokenOverride('tableCellPadding', v)}
      />
    </div>
  );
}
