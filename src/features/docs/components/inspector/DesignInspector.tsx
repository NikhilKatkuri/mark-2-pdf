'use client';

import { useState } from 'react';
import { ChevronRight, Download, RotateCcw } from 'lucide-react';
import { useDocumentStore } from '../../store/document-store';
import { FONT_OPTIONS, resolveTokens } from '../../themes/tokens';
import { ThemeSelector } from './ThemeSelector';
import { ColorControls } from './ColorControls';
import { TypographyControls } from './TypographyControls';
import { LayoutControls } from './LayoutControls';
import { CustomCssEditor } from './CustomCssEditor';

type InspectorTab = 'Style' | 'Page' | 'Advanced';

export function DesignInspector({ onExport }: { onExport: () => void }) {
  const [tab, setTab] = useState<InspectorTab>('Style');
  const [fontGroup, setFontGroup] = useState<'All' | 'Sans' | 'Serif' | 'Mono'>('All');
  const doc = useDocumentStore(s => s.document);
  const setToken = useDocumentStore(s => s.setTokenOverride);
  const reset = useDocumentStore(s => s.resetTokenOverrides);
  const tokens = resolveTokens(doc.themeId, doc.overrides);
  const fonts = [
    { name: 'Sans serif', description: 'Clean and contemporary', value: FONT_OPTIONS[0].value, group: 'Sans', sample: 'Aa' },
    { name: 'Georgia', description: 'Classic editorial serif', value: FONT_OPTIONS[1].value, group: 'Serif', sample: 'Aa' },
    { name: 'Arial', description: 'Familiar, neutral text', value: FONT_OPTIONS[4].value, group: 'Sans', sample: 'Aa' },
    { name: 'Monospace', description: 'Even character spacing', value: 'Consolas, "Courier New", monospace', group: 'Mono', sample: 'Aa' },
  ];
  return <aside className="inspector" aria-label="Design inspector">
    <div className="inspector-head">
      <div className="inspector-tabs" role="tablist" aria-label="Design settings">
        {(['Style', 'Page', 'Advanced'] as const).map(item =>
          <button key={item} role="tab" aria-selected={tab === item} onClick={() => setTab(item)}>{item}</button>
        )}
      </div>
    </div>
    <div className="inspector-sections" key={tab} role="tabpanel" aria-label={tab}>
      {tab === 'Style' && <>
        <div className="inspector-group"><div className="group-heading">Theme preset <span>{doc.themeId.replace('-', ' ')}</span></div><ThemeSelector/></div>
        <div className="inspector-group"><div className="group-heading">Typeface</div>
          <div className="typeface-categories">
            {(['All','Sans','Serif','Mono'] as const).map(group => <button key={group} aria-pressed={fontGroup === group}
              onClick={() => setFontGroup(group)}>{group}</button>)}
          </div>
          <div className="typeface-list">{fonts.filter(font => fontGroup === 'All' || font.group === fontGroup).map(font => <button key={font.name} className="typeface-card"
            aria-pressed={tokens.fontFamily === font.value} onClick={() => setToken('fontFamily', font.value)}>
            <span><strong>{font.name}</strong><small>{font.description}</small></span><b style={{fontFamily: font.value}}>{font.sample}</b>
          </button>)}</div>
        </div>
        <div className="inspector-group"><button className="fine-tune" onClick={() => setTab('Advanced')}>
          <span><strong>Fine-tune styles</strong><small>Colors, typography &amp; CSS</small></span><ChevronRight size={16}/>
        </button></div>
      </>}
      {tab === 'Page' && <div className="inspector-group"><div className="group-heading">Page layout</div><LayoutControls/></div>}
      {tab === 'Advanced' && <>
        <div className="inspector-group"><div className="group-heading">Typography</div><TypographyControls/></div>
        <div className="inspector-group"><div className="group-heading">Colors</div><ColorControls/></div>
        <div className="inspector-group"><div className="group-heading">Custom CSS</div><CustomCssEditor/></div>
        <div className="inspector-group"><button className="fine-tune" onClick={reset}><RotateCcw size={14}/> Reset style overrides</button></div>
      </>}
    </div>
    <div className="inspector-footer"><button className="download-pdf" onClick={onExport}><Download size={17}/> Download PDF</button>
      <small>Print or save using your browser</small></div>
  </aside>;
}
