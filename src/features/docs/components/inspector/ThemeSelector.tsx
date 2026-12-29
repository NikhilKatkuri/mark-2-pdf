'use client';

import { THEME_PRESETS } from '../../themes/tokens';
import { useDocumentStore } from '../../store/document-store';
import { THEME_IDS, type ThemeId } from '../../types/document';

export function ThemeSelector() {
  const themeId = useDocumentStore((s) => s.document.themeId);
  const setTheme = useDocumentStore((s) => s.setTheme);

  return (
    <div className="grid grid-cols-1 gap-1.5" role="radiogroup" aria-label="Document theme">
      {THEME_IDS.map((id: ThemeId) => {
        const preset = THEME_PRESETS[id];
        const active = themeId === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(id)}
            className={`theme-preset ${active ? 'theme-preset-active' : ''}`}
          >
            <span className="flex items-center gap-1" aria-hidden="true">
              <span
                className="size-3.5 rounded-full border border-black/10"
                style={{ background: preset.tokens.bg }}
              />
              <span
                className="size-3.5 rounded-full border border-black/10"
                style={{ background: preset.tokens.heading }}
              />
              <span
                className="size-3.5 rounded-full border border-black/10"
                style={{ background: preset.tokens.accent }}
              />
            </span>
            <span className="flex min-w-0 flex-col text-left">
              <span className="truncate text-xs font-medium">{preset.name}</span>
              <span className="truncate text-[10px] opacity-65">{preset.description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
