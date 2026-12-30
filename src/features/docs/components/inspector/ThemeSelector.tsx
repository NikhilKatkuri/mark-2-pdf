'use client';

import { THEME_PRESETS } from '../../themes/tokens';
import { useDocumentStore } from '../../store/document-store';
import { THEME_IDS } from '../../types/document';

export function ThemeSelector() {
  const theme = useDocumentStore(s => s.document.themeId);
  const setTheme = useDocumentStore(s => s.setTheme);
  return <div className="theme-grid" role="radiogroup" aria-label="Document theme">
    {THEME_IDS.map(id => {
      const preset = THEME_PRESETS[id];
      return <button key={id} type="button" role="radio" aria-checked={theme === id}
        title={preset.description} onClick={() => setTheme(id)} className={'theme-preset ' + (theme === id ? 'theme-preset-active' : '')}>
        <span className="preset-dots" aria-hidden="true"><i style={{background: preset.tokens.heading}}/><i style={{background: preset.tokens.accent}}/></span>
        <span>{preset.name}</span>
      </button>;
    })}
  </div>;
}
