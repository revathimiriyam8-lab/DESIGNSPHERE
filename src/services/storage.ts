import type {
  AssetItem,
  BrandKit,
  DesignProject,
  ProjectFolder,
  ProjectSnapshot,
  StorageStats,
  UserAccount,
  WorkspaceBackupPayload,
} from '../types/design';

const DB_NAME = 'designsphere_workspace_db';
const DB_VERSION = 1;
const LS_FALLBACK_PREFIX = 'designsphere_idb_fallback_';

export type StoreName =
  | 'users'
  | 'projects'
  | 'folders'
  | 'assets'
  | 'brandKits'
  | 'snapshots';

const ALL_STORES: StoreName[] = [
  'users',
  'projects',
  'folders',
  'assets',
  'brandKits',
  'snapshots',
];

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDB(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const storeName of ALL_STORES) {
          if (!db.objectStoreNames.contains(storeName)) {
            const store = db.createObjectStore(storeName, { keyPath: 'id' });
            if (storeName === 'users') {
              store.createIndex('email', 'email', { unique: true });
            } else {
              store.createIndex('ownerId', 'ownerId', { unique: false });
            }
          }
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function readFallbackStore<T>(storeName: StoreName): T[] {
  try {
    const raw = localStorage.getItem(LS_FALLBACK_PREFIX + storeName);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeFallbackStore<T>(storeName: StoreName, items: T[]): void {
  try {
    localStorage.setItem(LS_FALLBACK_PREFIX + storeName, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in fallback mode
  }
}

export async function getAllFromStore<T extends { id: string }>(storeName: StoreName): Promise<T[]> {
  const db = await openDB();
  if (!db) return readFallbackStore<T>(storeName);

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => resolve(readFallbackStore<T>(storeName));
    } catch {
      resolve(readFallbackStore<T>(storeName));
    }
  });
}

export async function getByOwner<T extends { id: string; ownerId: string }>(
  storeName: Exclude<StoreName, 'users'>,
  ownerId: string
): Promise<T[]> {
  const all = await getAllFromStore<T>(storeName);
  return all.filter((item) => item.ownerId === ownerId);
}

export async function getById<T extends { id: string }>(
  storeName: StoreName,
  id: string
): Promise<T | null> {
  const db = await openDB();
  if (!db) {
    return readFallbackStore<T>(storeName).find((item) => item.id === id) || null;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(id);
      req.onsuccess = () => resolve((req.result as T) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function putInStore<T extends { id: string }>(
  storeName: StoreName,
  record: T
): Promise<void> {
  const db = await openDB();
  if (!db) {
    const existing = readFallbackStore<T>(storeName);
    const idx = existing.findIndex((i) => i.id === record.id);
    if (idx >= 0) existing[idx] = record;
    else existing.push(record);
    writeFallbackStore(storeName, existing);
    return;
  }

  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to write record'));
    } catch (err) {
      reject(err);
    }
  });
}

export async function deleteFromStore(storeName: StoreName, id: string): Promise<void> {
  const db = await openDB();
  if (!db) {
    const existing = readFallbackStore<{ id: string }>(storeName).filter((i) => i.id !== id);
    writeFallbackStore(storeName, existing);
    return;
  }

  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to delete record'));
    } catch (err) {
      reject(err);
    }
  });
}

export async function getUserByEmail(email: string): Promise<UserAccount | null> {
  const normalized = email.trim().toLowerCase();
  const users = await getAllFromStore<UserAccount>('users');
  return users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function getWorkspaceStats(ownerId: string): Promise<StorageStats> {
  const [projects, assets, snapshots, brandKits] = await Promise.all([
    getByOwner<DesignProject>('projects', ownerId),
    getByOwner<AssetItem>('assets', ownerId),
    getByOwner<ProjectSnapshot>('snapshots', ownerId),
    getByOwner<BrandKit>('brandKits', ownerId),
  ]);

  const jsonBytes = new Blob([
    JSON.stringify({ projects, assets, snapshots, brandKits }),
  ]).size;

  let quotaEstimateBytes = 50 * 1024 * 1024;
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      if (est.quota) {
        quotaEstimateBytes = Math.min(est.quota, 250 * 1024 * 1024);
      }
    } catch {
      // keep default
    }
  }

  return {
    totalBytes: jsonBytes,
    projectsCount: projects.length,
    assetsCount: assets.length,
    snapshotsCount: snapshots.length,
    brandKitsCount: brandKits.length,
    quotaEstimateBytes,
  };
}

export async function exportWorkspaceBackup(
  ownerId: string,
  ownerEmail: string
): Promise<WorkspaceBackupPayload> {
  const [projects, folders, brandKits, assets, snapshots] = await Promise.all([
    getByOwner<DesignProject>('projects', ownerId),
    getByOwner<ProjectFolder>('folders', ownerId),
    getByOwner<BrandKit>('brandKits', ownerId),
    getByOwner<AssetItem>('assets', ownerId),
    getByOwner<ProjectSnapshot>('snapshots', ownerId),
  ]);

  return {
    app: 'DesignSphere',
