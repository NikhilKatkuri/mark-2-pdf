'use client';

import { IconButton } from '@/components/ui/icon';
import { useDocumentStore } from '../../store/document-store';
import { getDocumentStats } from '../../utils/markdown';
import type { EditorCommands } from '../codemirror_editor';
import type { MutableRefObject } from 'react';

interface Props {
  commandsRef: MutableRefObject<EditorCommands | null>;
}

export function EditorToolbar({ commandsRef }: Props) {
  const content = useDocumentStore((s) => s.document.content);
  const name = useDocumentStore((s) => s.document.name);
  const setName = useDocumentStore((s) => s.setName);
  const stats = getDocumentStats(content);

  return (
    <div className="editor-toolbar">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <input
          aria-label="Document name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          spellCheck={false}
          className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 text-[13px] font-medium text-[var(--gem-sys-color--on-surface)] outline-none hover:border-[var(--gem-sys-color--outline-variant)] focus:border-[var(--gem-sys-color--primary)]"
        />
      </div>
      <div className="flex items-center gap-0.5">
        <IconButton
          name="undo"
          size={4}
          title="Undo (Ctrl/Cmd+Z)"
          aria-label="Undo"
          className="p-1.5 text-[var(--gem-sys-color--on-surface-variant)]"
          onClick={() => commandsRef.current?.undo()}
        />
        <IconButton
          name="redo"
          size={4}
          title="Redo (Ctrl/Cmd+Shift+Z)"
          aria-label="Redo"
          className="p-1.5 text-[var(--gem-sys-color--on-surface-variant)]"
          onClick={() => commandsRef.current?.redo()}
        />
        <IconButton
          name="search"
          size={4}
          title="Find (Ctrl/Cmd+F)"
          aria-label="Find in document"
          className="p-1.5 text-[var(--gem-sys-color--on-surface-variant)]"
          onClick={() => commandsRef.current?.find()}
        />
      </div>
      <div className="editor-stats" aria-live="polite">
        <span>{stats.words.toLocaleString()} words</span>
        <span className="opacity-40">·</span>
        <span>{stats.characters.toLocaleString()} chars</span>
      </div>
    </div>
  );
}
