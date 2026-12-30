'use client';

import { Bold, Italic, Strikethrough, Heading1, Heading2, List, ListOrdered, Quote, Code2, Link2, Upload, WandSparkles, Undo2, Redo2, Search } from 'lucide-react';
import type { MutableRefObject } from 'react';
import type { EditorCommands } from '../codemirror_editor';
import { useDocumentStore } from '../../store/document-store';
import { beautifyMarkdown } from '@/lib/cleaner';
import { getDocumentStats } from '../../utils/markdown';

interface Props {
  commandsRef: MutableRefObject<EditorCommands | null>;
  onImportClick: () => void;
}

export function EditorToolbar({ commandsRef, onImportClick }: Props) {
  const content = useDocumentStore(s => s.document.content);
  const setContent = useDocumentStore(s => s.setContent);
  const notify = useDocumentStore(s => s.notify);
  const actions = [
    { label: 'Bold', icon: Bold, before: '**', after: '**' },
    { label: 'Italic', icon: Italic, before: '*', after: '*' },
    { label: 'Strikethrough', icon: Strikethrough, before: '~~', after: '~~' },
    { label: 'Heading 1', icon: Heading1, before: '# ', line: true },
    { label: 'Heading 2', icon: Heading2, before: '## ', line: true },
    { label: 'Bullet list', icon: List, before: '- ', line: true },
    { label: 'Numbered list', icon: ListOrdered, before: '1. ', line: true },
    { label: 'Block quote', icon: Quote, before: '> ', line: true },
    { label: 'Inline code', icon: Code2, before: '`', after: '`' },
    { label: 'Link', icon: Link2, before: '[', after: '](https://example.com)' },
  ];
  const beautify = () => {
    const next = beautifyMarkdown(content);
    setContent(next);
    notify(next === content ? 'Markdown is already clean.' : 'Markdown cleaned.');
  };
  return <div className="editor-toolbar" role="toolbar" aria-label="Markdown formatting">
    {actions.map(({label, icon: Icon, before, ...rest}) => {
      const after = 'after' in rest ? rest.after : undefined;
      const line = 'line' in rest ? rest.line : false;
      return <button key={label} type="button" title={label} aria-label={label}
        onMouseDown={e => e.preventDefault()} onClick={() => commandsRef.current?.format(before, after, line)}>
        <Icon size={15}/>
      </button>;
    })}
    <span className="toolbar-divider"/>
    <button title="Undo" aria-label="Undo" onClick={() => commandsRef.current?.undo()}><Undo2 size={15}/></button>
    <button title="Redo" aria-label="Redo" onClick={() => commandsRef.current?.redo()}><Redo2 size={15}/></button>
    <button title="Find" aria-label="Find in document" onClick={() => commandsRef.current?.find()}><Search size={15}/></button>
    <span className="toolbar-divider"/>
    <button className="toolbar-label" onClick={onImportClick} title="Import Markdown"><Upload size={14}/> File</button>
    <button className="toolbar-label" onClick={beautify} title="Clean AI Markdown"><WandSparkles size={14}/> Beautify</button>
  </div>;
}

export function EditorStats() {
  const content = useDocumentStore(s => s.document.content);
  const stats = getDocumentStats(content);
  return <div className="editor-stats editor-status"><span>{content.split('\n').length} lines</span><span>·</span>
    <span>{stats.words.toLocaleString()} words</span><span>·</span><span>{stats.characters.toLocaleString()} chars</span>
    <span className="status-language">GFM · UTF-8</span></div>;
}
