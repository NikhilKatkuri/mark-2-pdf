import Dexie, { type Table } from 'dexie';
import {
  DEFAULT_PREFERENCES,
  SAMPLE_README,
} from '../utils/markdown';
import {
  DEFAULT_TOKENS,
} from '../themes/tokens';
import {
  documentRecordSchema,
  preferencesSchema,
  type DocumentMeta,
  type DocumentRecord,
  type WorkspacePreferences,
} from '../types/document';

export type PreferencesRow = WorkspacePreferences & { key: string };

export class Make2PdfDatabase extends Dexie {
  documents!: Table<DocumentRecord, string>;
  preferences!: Table<PreferencesRow, string>;

  constructor(name = 'make2pdf-studio') {
    super(name);
    this.version(1).stores({
      documents: 'id, updatedAt, name',
      preferences: 'key',
    });
  }
}

export const db = new Make2PdfDatabase();

export const PREFERENCES_KEY = 'workspace';

export function createDocument(partial: Partial<DocumentRecord> = {}): DocumentRecord {
  const now = Date.now();
  return {
    id: partial.id ?? makeId(),
    name: partial.name ?? 'README.md',
    content: partial.content ?? SAMPLE_README,
    themeId: partial.themeId ?? 'modern',
    overrides: partial.overrides ?? {},
    customCss: partial.customCss ?? '',
    pageSize: partial.pageSize ?? 'A4',
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
  };
}

export function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function listDocuments(): Promise<DocumentMeta[]> {
  const rows = await db.documents.orderBy('updatedAt').reverse().toArray();
  return rows.map(({ id, name, updatedAt, createdAt }) => ({
    id,
    name,
    updatedAt,
    createdAt,
  }));
}

export async function getDocument(id: string): Promise<DocumentRecord | null> {
  const raw = await db.documents.get(id);
  if (!raw) return null;
  const parsed = documentRecordSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export async function putDocument(doc: DocumentRecord): Promise<void> {
  const parsed = documentRecordSchema.parse(doc);
  await db.documents.put(parsed);
}

export async function deleteDocument(id: string): Promise<void> {
  await db.documents.delete(id);
}

export async function duplicateDocument(id: string): Promise<DocumentRecord | null> {
  const source = await getDocument(id);
  if (!source) return null;
  const now = Date.now();
  const copy: DocumentRecord = {
    ...source,
    id: makeId(),
    name: `${source.name.replace(/(\.md|\.markdown)?$/i, '')} (copy).md`,
    createdAt: now,
    updatedAt: now,
  };
  await putDocument(copy);
  return copy;
}

export async function getPreferences(): Promise<WorkspacePreferences> {
  const row = await db.preferences.get(PREFERENCES_KEY);
  if (!row) return { ...DEFAULT_PREFERENCES };
  const parsed = preferencesSchema.safeParse(row);
  return parsed.success ? parsed.data : { ...DEFAULT_PREFERENCES };
}

export async function putPreferences(
  preferences: Partial<WorkspacePreferences>
): Promise<void> {
  const current = await getPreferences();
  const merged = { ...current, ...preferences };
  await db.preferences.put({
    ...preferencesSchema.parse(merged),
    key: PREFERENCES_KEY,
  });
}

/** Initialize storage with a sample README when empty. */
export async function ensureInitialDocument(): Promise<{
  document: DocumentRecord;
  documents: DocumentMeta[];
  preferences: WorkspacePreferences;
}> {
  let documents = await listDocuments();
  if (documents.length === 0) {
    const sample = createDocument({
      name: 'README.md',
      content: SAMPLE_README,
      themeId: 'modern',
      overrides: {},
      customCss: `/* Scoped to the document preview only */
blockquote {
  border-left-width: 3px;
  padding-left: 1rem;
}`,
    });
    await putDocument(sample);
    documents = await listDocuments();
  }
  const preferences = await getPreferences();
  const first = await getDocument(documents[0].id);
  return {
    document: first ?? createDocument({ overrides: { ...DEFAULT_TOKENS } }),
    documents,
    preferences,
  };
}
