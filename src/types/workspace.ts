export type CleanOptions = {
  chatter: boolean;
  citations: boolean;
  headings: boolean;
  math: boolean;
};

export type Theme = 'minimal' | 'academic' | 'technical' | 'executive' | 'resume';
export type PageSize = 'A4' | 'Letter' | 'A3';
export type Orientation = 'portrait' | 'landscape';
export type ExportKind = 'pdf' | 'md' | 'html' | 'docx';

export interface WorkspaceSettings {
  theme: Theme;
  size: PageSize;
  orientation: Orientation;
  margin: number;
  autoClean: boolean;
  clean: CleanOptions;
  running: boolean;
  header: string;
  footer: string;
  css: string;
}

export interface Draft {
  id: number;
  title: string;
  source: string;
  created: string;
}

export interface WorkspaceState {
  source: string;
  settings: WorkspaceSettings;
}
