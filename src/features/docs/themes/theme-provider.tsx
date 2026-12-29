'use client';

import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from 'react';
import { useDocumentStore } from '../store/document-store';
import { resolveTokens, scopeCustomCss, tokensToCssVariables } from './tokens';
import type { DocumentTokens } from '../types/document';

interface DocThemeValue {
  tokens: DocumentTokens;
  cssVariables: CSSProperties;
  scopedCss: string;
}

const DocThemeContext = createContext<DocThemeValue | null>(null);

export function DocThemeProvider({ children }: { children: ReactNode }) {
  const themeId = useDocumentStore((s) => s.document.themeId);
  const overrides = useDocumentStore((s) => s.document.overrides);
  const customCss = useDocumentStore((s) => s.document.customCss);
  const pageSize = useDocumentStore((s) => s.document.pageSize);
  const appTheme = useDocumentStore((s) => s.preferences.appTheme);

  const value = useMemo<DocThemeValue>(() => {
    const tokens = resolveTokens(themeId, overrides);
    return {
      tokens,
      cssVariables: tokensToCssVariables(tokens, pageSize) as CSSProperties,
      scopedCss: scopeCustomCss(customCss),
    };
  }, [themeId, overrides, customCss, pageSize]);

  return (
    <DocThemeContext.Provider value={value}>
      <div className="theme-host" data-app-theme={appTheme}>
        {children}
      </div>
    </DocThemeContext.Provider>
  );
}

export function useDocTheme(): DocThemeValue {
  const value = useContext(DocThemeContext);
  if (!value) throw new Error('useDocTheme must be used within DocThemeProvider');
  return value;
}
