'use client';

import { useDocumentStore } from '../../store/document-store';
import { CODE_FONT_OPTIONS, FONT_OPTIONS, resolveTokens } from '../../themes/tokens';
import { ControlRow, RangeControl, SelectControl } from './InspectorControls';

export function TypographyControls() {
  const themeId = useDocumentStore((s) => s.document.themeId);
  const overrides = useDocumentStore((s) => s.document.overrides);
  const setTokenOverride = useDocumentStore((s) => s.setTokenOverride);
  const tokens = resolveTokens(themeId, overrides);

  return (
    <div className="flex flex-col gap-1">
      <SelectControl
        label="Font family"
        token="--doc-font-family"
        value={tokens.fontFamily}
        options={FONT_OPTIONS}
        onChange={(v) => setTokenOverride('fontFamily', v)}
      />
      <RangeControl
        label="Body font size"
        token="--doc-font-size"
        value={tokens.fontSize}
        min={8}
        max={18}
        step={0.5}
        unit="pt"
        onChange={(v) => setTokenOverride('fontSize', v)}
      />
      <RangeControl
        label="Heading scale"
        token="--doc-h1-size"
        value={tokens.headingScale}
        min={1.05}
        max={1.6}
        step={0.01}
        unit="×"
        onChange={(v) => setTokenOverride('headingScale', v)}
      />
      <RangeControl
        label="Line height"
        token="--doc-line-height"
        value={tokens.lineHeight}
        min={1.2}
        max={2.2}
        step={0.05}
        onChange={(v) => setTokenOverride('lineHeight', v)}
      />
      <ControlRow label="Heading weight" token="--doc-heading-weight" value={tokens.headingWeight}>
        <select
          aria-label="Heading weight"
          value={tokens.headingWeight}
          onChange={(e) => setTokenOverride('headingWeight', Number(e.target.value))}
          className="inspector-select"
        >
          <option value={500}>Medium (500)</option>
          <option value={600}>Semibold (600)</option>
          <option value={700}>Bold (700)</option>
          <option value={800}>Extra bold (800)</option>
        </select>
      </ControlRow>
      <RangeControl
        label="Paragraph spacing"
        token="--doc-paragraph-spacing"
        value={tokens.paragraphSpacing}
        min={0}
        max={32}
        unit="px"
        onChange={(v) => setTokenOverride('paragraphSpacing', v)}
      />
      <SelectControl
        label="Code font family"
        token="--doc-code-font-family"
        value={tokens.codeFontFamily}
        options={CODE_FONT_OPTIONS}
        onChange={(v) => setTokenOverride('codeFontFamily', v)}
      />
      <RangeControl
        label="Code font size"
        token="--doc-code-font-size"
        value={tokens.codeFontSize}
        min={7}
        max={14}
        step={0.5}
        unit="pt"
        onChange={(v) => setTokenOverride('codeFontSize', v)}
      />
    </div>
  );
}
