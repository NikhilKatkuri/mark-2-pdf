import React, { useEffect, useMemo, useRef, useState } from 'react';
import { cleanMarkdown, defaultClean, type CleanOptions } from './lib/cleaner';
import { renderMarkdown, renderDiagrams } from './lib/markdown';
import { exportMarkdown, exportHtml, exportDocx } from './lib/exporters';
import { paginatePreview, previewContent } from './lib/pagination';
import { EditorHighlight } from './components/EditorHighlight';
import { listDrafts, saveDraft, type Draft } from './lib/drafts';
import './styles/document.css';
import './styles/app.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github.css';

const sample = `# Project Atlas

**Product brief** · December 2026

## Overview

Project Atlas is a workspace for turning complex
research into clear, actionable documents. It brings
notes, analysis, and decisions together in one place.

## Key objectives

- **Clarity** — Present information in a structured,
  readable format.
- **Speed** — Move from first draft to polished PDF
  in minutes.
- **Privacy** — Keep sensitive documents on the
  user's device.

## Milestones

| Phase | Deliverable | Status |
| --- | --- | --- |
| 01 | Research & discovery | Complete |
| 02 | Workspace prototype | In progress |
| 03 | Public release | Planned |

## Next steps

Review the initial prototype and collect feedback from the team before the next iteration.`;
const paths: Record<string, React.ReactNode> = {
  file: <><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v6h5M9 13h7M9 17h7"/></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 16v5h16v-5"/></>,
  sparkle: <><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/></>,
  sliders: <><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="white"/><circle cx="15" cy="17" r="2.5" fill="white"/></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></>,
  code: <><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  upload: <><path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/></>,
  check: <path d="m4 12 5 5L20 6"/>,
  layout: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 4v16"/></>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  history: <><path d="M3 12a9 9 0 1 0 3-7M3 3v6h6"/><path d="M12 7v5l3 2"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>
};
function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
type Settings = { theme: string; size: string; orientation: string; margin: number; autoClean: boolean; clean: CleanOptions; running: boolean; header: string; footer: string; css: string };
const defaults: Settings = { theme: 'academic', size: 'A4', orientation: 'portrait', margin: 18, autoClean: true, clean: defaultClean, running: true, header: '', footer: '', css: '' };
function load() {
  try { const saved = JSON.parse(localStorage.getItem('mark2pdf-workspace') || localStorage.getItem('openmd-workspace') || 'null'); return { source: typeof saved?.source === 'string' ? saved.source : sample, settings: { ...defaults, ...saved?.settings, clean: { ...defaultClean, ...saved?.settings?.clean } } as Settings }; }
  catch { return { source: sample, settings: defaults }; }
}
const initial = load();
export default function App() {
  const [source, setSource] = useState(initial.source);
  const [settings, setSettings] = useState<Settings>(initial.settings);
  const [drawer, setDrawer] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [menu, setMenu] = useState(false);
  const [saved, setSaved] = useState(true);
  const [notice, setNotice] = useState('');
  const [split, setSplit] = useState(43);
  const [lineScroll, setLineScroll] = useState(0);
  const editor = useRef<HTMLTextAreaElement>(null);
  const highlight = useRef<HTMLPreElement>(null);
  const preview = useRef<HTMLElement>(null);
  const diagramTask = useRef<Promise<void>>(Promise.resolve());
  const workspace = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const html = useMemo(() => renderMarkdown(source), [source]);
  const words = useMemo(() => source.trim() ? source.trim().split(/\s+/).length : 0, [source]);
  const patch = (p: Partial<Settings>) => setSettings(s => ({ ...s, ...p }));
  async function openHistory() {
    try { setDrafts(await listDrafts()); setHistoryOpen(true); }
    catch { setNotice('Draft history is unavailable in this browser.'); }
  }
  async function snapshot() {
    try { await saveDraft(source); setDrafts(await listDrafts()); setNotice('Draft snapshot saved.'); }
    catch { setNotice('Could not save this snapshot.'); }
  }
  useEffect(() => {
    setSaved(false);
    const timer = setTimeout(() => { try { localStorage.setItem('mark2pdf-workspace', JSON.stringify({ source, settings })); setSaved(true); } catch { setNotice('Local storage is unavailable. Export your draft to keep it.'); } }, 500);
    return () => clearTimeout(timer);
  }, [source, settings]);
  useEffect(() => {
    if (!preview.current) return;
    let cancelled = false;
    const article = preview.current;
    const paginate = () => { if (!cancelled) paginatePreview(article, settings.size, settings.orientation === 'landscape'); };
    let width = 0;
    const observer = new ResizeObserver(entries => {
      const next = entries[0].contentRect.width;
      if (next !== width) { width = next; paginate(); }
    });
    observer.observe(article);
    diagramTask.current = renderDiagrams(article, () => cancelled).then(paginate).catch(paginate);
    return () => { cancelled = true; observer.disconnect(); };
  }, [html, settings.size, settings.orientation, settings.theme]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(t); }, [notice]);
  const page = settings.size + ' ' + settings.orientation;
  const clean = () => { const next = cleanMarkdown(source, settings.clean); setSource(next); setNotice(next === source ? 'Your document is already clean.' : 'Markdown cleaned.'); };
  const doExport = async (kind: string) => {
    setMenu(false);
    try {
      await diagramTask.current;
      if (kind === 'pdf') { await new Promise(r => setTimeout(r, 100)); window.print(); }
      if (kind === 'md') exportMarkdown(source);
      if (kind === 'html') await exportHtml(previewContent(preview.current, html), settings.theme, page);
      if (kind === 'docx') await exportDocx(previewContent(preview.current, html));
    } catch { setNotice('Export could not be completed. Please try again.'); }
  };
  function onFile(f?: File) {
    if (!f) return;
    if (!/\.(md|markdown|txt)$/i.test(f.name)) { setNotice('Choose a Markdown or text file.'); return; }
    void f.text().then(t => { setSource(settings.autoClean ? cleanMarkdown(t, settings.clean) : t); setNotice('File opened locally.'); });
  }
  function resize(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !workspace.current) return;
    const r = workspace.current.getBoundingClientRect();
    setSplit(Math.min(65, Math.max(28, (e.clientX - r.left) / r.width * 100)));
  }
  return <div className="app">
    <header className="topbar">
      <div className="brand"><span className="brand-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 3h10l4 4v14H5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M14 3v5h5M8 16v-5l4 4 4-4v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span>MARK<span className="brand-accent">2PDF</span></span></div>
      <span className="top-divider"/><span className="top-label">Markdown Studio</span>
      <div className="privacy"><Icon name="lock" size={15}/> <span>Local & private</span></div>
    </header>
    <main className="main">
      <section className="intro">
        <div><div className="eyebrow"><span className="eyebrow-line"/> DOCUMENT WORKSPACE</div><h1>Markdown to PDF Studio</h1><p>Write, refine, and export polished documents right in your browser.</p></div>
        <div className="export-group">
          <button className="primary" onClick={() => void doExport('pdf')}><Icon name="download"/> Export PDF</button>
          <button className="primary export-toggle" aria-label="More export formats" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name="chevron" size={16}/></button>
          {menu && <div className="export-menu">{[['md','Markdown (.md)'],['html','HTML (.html)'],['docx','Word (.docx)']].map(([k,l]) => <button key={k} onClick={() => void doExport(k)}>{l}</button>)}</div>}
        </div>
      </section>
      <section className="toolbar" aria-label="Document settings">
        <div className="tool-field"><label htmlFor="theme">Document theme</label><div className="select-wrap"><select id="theme" value={settings.theme} onChange={e => patch({ theme: e.target.value })}>{['minimal','academic','technical','executive','resume'].map(t => <option key={t} value={t}>{t === 'technical' ? 'Technical Spec' : t[0].toUpperCase()+t.slice(1)}</option>)}</select><Icon name="chevron" size={15}/></div></div>
        <div className="tool-field"><label htmlFor="size">Page size</label><div className="select-wrap"><select id="size" value={settings.size} onChange={e => patch({ size: e.target.value })}>{['A4','Letter','A3'].map(t => <option key={t}>{t}</option>)}</select><Icon name="chevron" size={15}/></div></div>
        <div className="tool-field"><label htmlFor="orientation">Orientation</label><div className="select-wrap"><select id="orientation" value={settings.orientation} onChange={e => patch({ orientation: e.target.value })}><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select><Icon name="chevron" size={15}/></div></div>
        <div className="tool-separator"/>
        <div className="tool-actions"><button className="secondary" onClick={clean}><Icon name="sparkle" size={17}/> Clean Markdown</button><button className="secondary settings-btn" onClick={() => setDrawer(true)}><Icon name="sliders" size={17}/> Settings</button><button className="secondary" onClick={() => void openHistory()}><Icon name="history" size={17}/> History</button></div>
      </section>
      <div className="workspace" ref={workspace} style={{ gridTemplateColumns: split + '% 8px minmax(0,1fr)' }}>
        <section className="pane editor-pane" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}>
          <div className="pane-head"><div className="pane-title"><span className="pane-icon"><Icon name="code" size={17}/></span><h2>Markdown editor</h2></div><button className="icon-button" title="Open Markdown file" aria-label="Open Markdown file" onClick={() => file.current?.click()}><Icon name="upload" size={17}/></button><input ref={file} type="file" accept=".md,.markdown,.txt" hidden onChange={e => { onFile(e.target.files?.[0]); e.target.value = ''; }}/></div>
          <div className="editor-body"><div className="line-numbers" aria-hidden="true"><div style={{ transform: 'translateY(-' + lineScroll + 'px)' }}>{Array.from({ length: source.split('\n').length }, (_, i) => <div key={i}>{i+1}</div>)}</div></div>
          <div className="editor-input"><div className="highlight-clip" aria-hidden="true"><pre ref={highlight}><EditorHighlight source={source}/></pre></div>
          <textarea ref={editor} aria-label="Markdown source" spellCheck={false} wrap="off" value={source} onChange={e => setSource(e.target.value)} onScroll={e => { setLineScroll(e.currentTarget.scrollTop); if (highlight.current) highlight.current.style.transform = 'translate(' + -e.currentTarget.scrollLeft + 'px,' + -e.currentTarget.scrollTop + 'px)'; }} onPaste={e => { if (settings.autoClean) { const raw = e.clipboardData.getData('text/plain'); const cleaned = cleanMarkdown(raw, settings.clean); if (raw !== cleaned) { e.preventDefault(); const el = e.currentTarget; const a = el.selectionStart, b = el.selectionEnd; setSource(source.slice(0,a)+cleaned+source.slice(b)); requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = a + cleaned.length; }); } } }}/></div></div>
          <div className="pane-foot"><span className="status-dot"/> {saved ? 'Saved locally' : 'Saving…'} <span className="foot-right">Markdown</span></div>
        </section>
        <div className="resize" role="separator" aria-label="Resize panes" aria-orientation="vertical" tabIndex={0} onKeyDown={e => { if (e.key === 'ArrowLeft') setSplit(s => Math.max(28,s-2)); if (e.key === 'ArrowRight') setSplit(s => Math.min(65,s+2)); }} onPointerDown={resize} onPointerMove={move}><span/></div>
        <section className="pane preview-pane">
          <div className="pane-head"><div className="pane-title"><span className="pane-icon"><Icon name="eye" size={17}/></span><h2>Live preview</h2></div><span className="page-tag">{settings.size} · {settings.orientation === 'portrait' ? 'Portrait' : 'Landscape'}</span></div>
          <div className="preview-scroll"><article ref={preview} className={'document theme-' + settings.theme + (settings.orientation === 'landscape' ? ' landscape' : '')} dangerouslySetInnerHTML={{ __html: html }}/></div>
          <div className="pane-foot"><span className="status-dot"/> Preview up to date <span className="foot-right">Print layout</span></div>
        </section>
      </div>
      <footer className="metrics"><div><Icon name="layout" size={16}/> <span><strong>{words.toLocaleString()}</strong> words</span><i/><span><strong>{Math.max(1, Math.ceil(words / 450))}</strong> est. pages</span><i/><span><strong>{Math.max(1, Math.ceil(words / 220))}</strong> min read</span><i/><span>~<strong>{Math.ceil(source.length / 4).toLocaleString()}</strong> tokens</span></div><span className="privacy-foot"><Icon name="lock" size={14}/> Your files stay on this device</span></footer>
    </main>
    <style>{'@page { size: ' + page + '; margin: ' + settings.margin + 'mm; ' +
      (settings.running ? '@bottom-right { content: "Page " counter(page) " of " counter(pages); font-size: 9pt; color: #666; }' : '') +
      (settings.header ? '@top-left { content: ' + JSON.stringify(settings.header) + '; font-size: 9pt; color: #666; }' : '') +
      (settings.footer ? '@bottom-left { content: ' + JSON.stringify(settings.footer) + '; font-size: 9pt; color: #666; }' : '') + ' }'}</style>
    {settings.css && <style>{'@media print {' + settings.css + '}'}</style>}
    {drawer && <div className="overlay" onMouseDown={() => setDrawer(false)}><aside className="drawer" role="dialog" aria-modal="true" aria-label="Workspace settings" onMouseDown={e => e.stopPropagation()}>
      <div className="drawer-head"><h2>Workspace settings</h2><button className="icon-button" aria-label="Close settings" onClick={() => setDrawer(false)}><Icon name="close"/></button></div>
      <label className="setting-row">Page margins (mm)<input type="number" min="5" max="45" value={settings.margin} onChange={e => patch({ margin: Math.min(45, Math.max(5, Number(e.target.value) || 5)) })}/></label>
      <label className="setting-row">Page numbers<input type="checkbox" checked={settings.running} onChange={e => patch({ running: e.target.checked })}/></label>
      <label className="setting-row">Running header<input className="running-input" value={settings.header} onChange={e => patch({ header: e.target.value })}/></label>
      <label className="setting-row">Running footer<input className="running-input" value={settings.footer} onChange={e => patch({ footer: e.target.value })}/></label>
      <h3>Markdown cleanup</h3>
      <label className="setting-row">Clean on paste<input type="checkbox" checked={settings.autoClean} onChange={e => patch({ autoClean: e.target.checked })}/></label>
      {([['chatter','Remove AI introductions'],['citations','Remove citation artifacts'],['headings','Promote headings'],['math','Normalize math delimiters']] as const).map(([k,l]) => <label className="setting-row" key={k}>{l}<input type="checkbox" checked={settings.clean[k]} onChange={e => patch({ clean: { ...settings.clean, [k]: e.target.checked } })}/></label>)}
      <h3>Custom print CSS</h3><textarea className="css-input" value={settings.css} placeholder=".document { font-size: 11pt; }" onChange={e => patch({ css: e.target.value })}/>
      <button className="secondary" onClick={() => { patch(defaults); setNotice('Settings reset.'); }}>Reset settings</button>
    </aside></div>}
    {historyOpen && <div className="overlay" onMouseDown={() => setHistoryOpen(false)}><aside className="drawer" role="dialog" aria-modal="true" aria-label="Draft history" onMouseDown={e => e.stopPropagation()}>
      <div className="drawer-head"><h2>Draft history</h2><button className="icon-button" aria-label="Close history" onClick={() => setHistoryOpen(false)}><Icon name="close"/></button></div>
      <button className="secondary" onClick={() => void snapshot()}>Save snapshot</button>
      {drafts.length === 0 ? <p>No snapshots yet. Save a snapshot to keep a version of your draft.</p> : <ul className="draft-list">{drafts.map(d => <li key={d.id}><button className="secondary" onClick={async () => {
        try { await saveDraft(source); setSource(d.source); setHistoryOpen(false); setNotice('Draft restored. Previous draft saved as a snapshot.'); }
        catch { setNotice('Could not preserve the current draft.'); }
      }}><strong>{d.title}</strong><small>{new Date(d.created).toLocaleString()}</small></button></li>)}</ul>}
    </aside></div>}
    {notice && <div className="toast" role="status">{notice}</div>}
  </div>;
}
