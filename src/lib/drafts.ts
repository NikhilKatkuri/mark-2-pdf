export type Draft = { id: number; title: string; source: string; created: string };
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('openmd2pdf-drafts', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function listDrafts(): Promise<Draft[]> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('drafts', 'readonly');
    const request = tx.objectStore('drafts').getAll();
    request.onsuccess = () => resolve((request.result as Draft[]).sort((a,b) => b.id - a.id));
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => db.close();
  });
}
export async function saveDraft(source: string): Promise<void> {
  const db = await database();
  const id = Date.now();
  const title = source.match(/^#{1,6}\s+(.+)$/m)?.[1] || 'Untitled draft';
  return new Promise((resolve, reject) => {
    const tx = db.transaction('drafts', 'readwrite');
    tx.objectStore('drafts').put({ id, title, source, created: new Date(id).toISOString() } satisfies Draft);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
