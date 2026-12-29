'use client';

import { ChevronDown, PanelRightClose, RotateCcw } from 'lucide-react';
import { useDocumentStore } from '../../store/document-store';
import { INSPECTOR_SECTIONS, type InspectorSection } from '../../types/document';
import { ThemeSelector } from './ThemeSelector';
import { ColorControls } from './ColorControls';
import { TypographyControls } from './TypographyControls';
import { LayoutControls } from './LayoutControls';
import { CustomCssEditor } from './CustomCssEditor';

const SECTION_LABELS: Record<InspectorSection, string> = {
  themes: 'Themes',
  colors: 'Colors',
  typography: 'Typography',
  layout: 'Layout',
  css: 'Custom CSS',
};

export function DesignInspector({ onClose }: { onClose?: () => void }) {
  const activeSection = useDocumentStore((s) => s.preferences.activeSection);
  const setActiveSection = useDocumentStore((s) => s.setActiveSection);
  const resetTokenOverrides = useDocumentStore((s) => s.resetTokenOverrides);
  const resetLayout = useDocumentStore((s) => s.resetLayout);
  const overrides = useDocumentStore((s) => s.document.overrides);
  const setInspectorCollapsed = useDocumentStore((s) => s.setInspectorCollapsed);
  const overrideCount = Object.keys(overrides).length;

  return (
    <aside className="inspector" aria-label="Design inspector">
      <div className="inspector-head">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="text-xs font-semibold tracking-wide">DESIGN</span>
          {overrideCount > 0 && (
            <span className="inspector-badge" title="Token overrides from selected theme">
              {overrideCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          {overrideCount > 0 && (
            <button
              type="button"
              className="inspector-icon-btn"
              title="Reset token overrides"
              aria-label="Reset token overrides"
              onClick={resetTokenOverrides}
            >
              <RotateCcw size={13} />
            </button>
          )}
          <button
            type="button"
            className="inspector-icon-btn"
            title="Reset layout"
            aria-label="Reset layout"
            onClick={resetLayout}
          >
            <span className="text-[10px] font-medium">Reset layout</span>
          </button>
          <button
            type="button"
            className="inspector-icon-btn"
            title="Collapse inspector"
            aria-label="Collapse inspector"
            onClick={() => {
              setInspectorCollapsed(true);
              onClose?.();
            }}
          >
            <PanelRightClose size={15} />
          </button>
        </div>
      </div>

      <div className="inspector-sections">
        {INSPECTOR_SECTIONS.map((section) => {
          const open = activeSection === section;
          return (
            <section key={section} className="inspector-section">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setActiveSection(section)}
                className={`inspector-section-head ${open ? 'is-open' : ''}`}
              >
                <span>{SECTION_LABELS[section]}</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-150 ${open ? '' : '-rotate-90'}`}
                />
              </button>
              {open && (
                <div className="inspector-section-body">
                  {section === 'themes' && <ThemeSelector />}
                  {section === 'colors' && <ColorControls />}
                  {section === 'typography' && <TypographyControls />}
                  {section === 'layout' && <LayoutControls />}
                  {section === 'css' && <CustomCssEditor />}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
