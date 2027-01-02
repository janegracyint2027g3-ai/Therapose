/**
 * Persistent browser-side binary storage for assigned exercise videos using IndexedDB.
 * Stores real uploaded/recorded Blob/File data keyed by assetId so videos remain
 * playable across page reloads and role switches (Physiotherapist -> Patient).
 */

const DB_NAME = 'therapose_exercise_videos_db';
const DB_VERSION = 1;
const STORE_NAME = 'video_blobs';

function openVideoDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open video database.'));
  });
}

export async function saveVideoBlob(assetId, blob) {
  if (!assetId || !blob) return false;
  try {
    const db = await openVideoDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, assetId);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error('Failed to store video blob.'));
      };
    });
  } catch {
    return false;
  }
}

export async function getVideoBlob(assetId) {
  if (!assetId) return null;
  try {
    const db = await openVideoDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).get(assetId);
      request.onsuccess = () => {
        db.close();
        resolve(request.result || null);
      };
      request.onerror = () => {
        db.close();
        reject(request.error || new Error('Failed to read video blob.'));
      };
    });
  } catch {
    return null;
  }
}

export async function deleteVideoBlob(assetId) {
  if (!assetId) return false;
  try {
    const db = await openVideoDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(assetId);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error('Failed to delete video blob.'));
      };
    });
  } catch {
    return false;
  }
}
