'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CircleHelp,
  Copy,
  FilePlus2,
  FileText,
  Moon,
  PanelRight,
  Sparkles,
  Sun,
  Trash2,
  CloudOff,
  Loader2,
} from 'lucide-react';
import { IconButton } from '@/components/ui/icon';
import MaterialButton from '@/components/ui/material_button';
import Spacer from '@/components/ui/Spacer';
import DocumentTitle from '../document_title';
import { useDocumentStore } from '../../store/document-store';
import { cleanMarkdown } from '@/lib/cleaner';
import { defaultClean } from '@/lib/cleaner';
import type { ExportKind } from '../../types/document';

interface Props {
  onImportClick: () => void;
  onExport: (kind: ExportKind) => void;
  onToggleInspector: () => void;
}

function formatRelative(timestamp: number): string {
  const diff = Date.now() - timestamp;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function WorkspaceToolbar({
  onImportClick,
  onExport,
  onToggleInspector,
}: Props) {
  const doc = useDocumentStore((s) => s.document);
  const documents = useDocumentStore((s) => s.documents);
  const saveStatus = useDocumentStore((s) => s.saveStatus);
  const appTheme = useDocumentStore((s) => s.preferences.appTheme);
  const setName = useDocumentStore((s) => s.setName);
  const setContent = useDocumentStore((s) => s.setContent);
  const setAppTheme = useDocumentStore((s) => s.setAppTheme);
  const notify = useDocumentStore((s) => s.notify);
  const createNewDocument = useDocumentStore((s) => s.createNewDocument);
  const selectDocument = useDocumentStore((s) => s.selectDocument);
  const duplicateCurrentDocument = useDocumentStore((s) => s.duplicateCurrentDocument);
  const deleteCurrentDocument = useDocumentStore((s) => s.deleteCurrentDocument);
  const setShortcutsOpen = useDocumentStore((s) => s.setShortcutsOpen);

  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [docsMenuOpen, setDocsMenuOpen] = useState(false);
  const [starred, setStarred] = useState(false);
  const menusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exportMenuOpen && !docsMenuOpen) return;
    const close = (e: MouseEvent) => {
      if (menusRef.current && !menusRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
        setDocsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [exportMenuOpen, docsMenuOpen]);

  const clean = () => {
    const next = cleanMarkdown(doc.content, defaultClean);
    setContent(next);
    notify(next === doc.content ? 'Markdown is already clean.' : 'Markdown cleaned.');
  };

  return (
    <header className="studio-header" ref={menusRef}>
      <div className="flex min-w-0 items-center gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="" className="size-8 shrink-0 select-none" />
        <span className="brand-wordmark">Make <span>2</span> PDF</span>
        <Spacer className="h-5 mx-1.5" />
        <div className="hidden min-w-0 sm:block">
          <DocumentTitle
            title={doc.name}
            mutater={(value) => setName(value)}
          />
        </div>
        <span className="save-pill" aria-live="polite" title="Local save status">
          {saveStatus === 'saving' ? (
            <><Loader2 size={12} className="animate-spin" /> Saving…</>
          ) : saveStatus === 'error' ? (
            <><CloudOff size={12} /> Save failed</>
          ) : (
            <><Check size={12} /> Saved</>
          )}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <IconButton
          name="undo"
          size={4}
          className="max-lg:hidden"
          title="Undo (Ctrl/Cmd+Z)"
          aria-label="Undo"
          onClick={() => document.dispatchEvent(new CustomEvent('make2pdf:undo'))}
        />
        <IconButton
          name="redo"
          size={4}
          className="max-lg:hidden"
          title="Redo (Ctrl/Cmd+Shift+Z)"
          aria-label="Redo"
          onClick={() => document.dispatchEvent(new CustomEvent('make2pdf:redo'))}
        />
        <IconButton
          className="max-md:hidden"
          title="Find (Ctrl/Cmd+F)"
          aria-label="Find in document"
          onClick={() => document.dispatchEvent(new CustomEvent('make2pdf:find'))}
        >
          <span className="text-xs font-semibold">Aa</span>
        </IconButton>
        <IconButton
          name="upload"
          size={4}
          title="Import Markdown (.md / .markdown)"
          aria-label="Import Markdown"
          onClick={onImportClick}
        />
        <IconButton
          title="Clean Markdown"
          aria-label="Clean Markdown"
          className="text-[var(--gem-sys-color--primary)]"
          onClick={clean}
        >
          <Sparkles size={16} />
        </IconButton>
        <IconButton
          title={starred ? 'Remove star' : 'Star document'}
          aria-label="Star document"
          className="max-xl:hidden"
          active={starred}
          onClick={() => setStarred((v) => !v)}
        >
          <span className={starred ? 'text-[var(--gem-sys-color--brand-yellow)]' : ''}>
            ★
          </span>
        </IconButton>

        <Spacer className="h-5 mx-1" />

        <div className="relative">
          <IconButton
            title="Local documents"
            aria-label="Local documents"
            active={docsMenuOpen}
            onClick={() => {
              setDocsMenuOpen((v) => !v);
              setExportMenuOpen(false);
            }}
          >
            <FileText size={17} />
          </IconButton>
          {docsMenuOpen && (
            <div className="header-menu header-menu-docs" role="menu">
              <div className="header-menu-title">Local documents</div>
              <div className="header-menu-actions">
                <button type="button" onClick={() => void createNewDocument()}>
                  <FilePlus2 size={14} /> New
                </button>
                <button type="button" onClick={() => void duplicateCurrentDocument()}>
                  <Copy size={14} /> Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCurrentDocument()}
                  className="danger"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
              <ul className="doc-list">
                {documents.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={item.id === doc.id ? 'true' : undefined}
                      onClick={() => {
                        void selectDocument(item.id);
                        setDocsMenuOpen(false);
                      }}
                    >
                      <span className="truncate">{item.name}</span>
                      <small>{formatRelative(item.updatedAt)}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <IconButton
          title="Toggle application theme"
          aria-label="Toggle application theme"
          onClick={() => setAppTheme(appTheme === 'light' ? 'dark' : 'light')}
        >
          {appTheme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </IconButton>

        <IconButton
          title="Keyboard shortcuts"
          aria-label="Keyboard shortcuts"
          className="max-md:hidden"
          onClick={() => setShortcutsOpen(true)}
        >
          <CircleHelp size={16} />
        </IconButton>

        <IconButton
          title="Toggle design inspector"
          aria-label="Toggle design inspector"
          onClick={onToggleInspector}
        >
          <PanelRight size={16} />
        </IconButton>

        <div className="relative ml-1">
          <MaterialButton
            title="Export PDF"
            onSecondaryClick={() => {
              setExportMenuOpen((v) => !v);
              setDocsMenuOpen(false);
            }}
            onClick={() => {
              setExportMenuOpen(false);
              onExport('pdf');
            }}
          />
          {exportMenuOpen && (
            <div className="header-menu header-menu-export" role="menu">
              <button type="button" onClick={() => onExport('pdf')}>
                Export PDF
              </button>
              <button type="button" onClick={() => onExport('docx')}>
                Export Word (.docx)
              </button>
              <button type="button" onClick={() => onExport('md')}>
                Download Markdown (.md)
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
