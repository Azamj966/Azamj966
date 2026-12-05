const DB_NAME = 'voyage-ticket-files';
const STORE = 'files';
const DB_VERSION = 1;
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function isAllowedTicketFile(file: File): boolean {
  const mime = file.type.toLowerCase();
  if (mime === 'application/pdf') return true;
  if (mime.startsWith('image/')) return true;
  const name = file.name.toLowerCase();
  return name.endsWith('.pdf') || /\.(png|jpe?g|webp|gif)$/.test(name);
}

export async function saveTicketFile(ticketId: string, file: File): Promise<void> {
  if (!isAllowedTicketFile(file)) {
    throw new Error('Only PDF or image files are allowed');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('File must be under 4 MB');
  }
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(file, ticketId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function getTicketFile(ticketId: string): Promise<Blob | null> {
  const db = await openDb();
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(ticketId);
    req.onsuccess = () => resolve((req.result as Blob) || null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return blob;
}

export async function deleteTicketFile(ticketId: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(ticketId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function openTicketFile(ticketId: string, fileName?: string): Promise<void> {
  const blob = await getTicketFile(ticketId);
  if (!blob) throw new Error('File not found');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  if (fileName) a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
