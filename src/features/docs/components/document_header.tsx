'use client';

import DocumentTitle from './document_title';
import MaterialButton from '@/components/ui/material_button';

interface Props {
  title: string;
  onRename: (next: string) => void;
  onPrivacyClick: () => void;
}

function DocumentHeader({ title, onRename, onPrivacyClick }: Props) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 3h10l4 4v14H5z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M14 3v5h5M8 16v-5l4 4 4-4v5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span>
          MARK<span className="brand-accent">2PDF</span>
        </span>
      </div>
      <span className="top-divider" />
      <span className="top-label">Markdown Studio</span>
      <span className="top-divider" />
      <DocumentTitle title={title} mutater={onRename} />
      <div className="ml-auto">
        <MaterialButton title="Local & private" onSecondaryClick={onPrivacyClick} />
      </div>
    </header>
  );
}

export default DocumentHeader;
