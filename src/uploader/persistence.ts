import type { PersistedUpload } from "./persistenceTypes"

/* ============================================================
   IndexedDB setup
   ============================================================ */

const DB_NAME = "uploader-db"
const DB_VERSION = 1
const STORE_NAME = "uploads"

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "fileId" })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

/* ============================================================
   Persistence operations
   ============================================================ */

export async function saveUploadState(
  state: PersistedUpload
): Promise<void> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const store = tx.objectStore(STORE_NAME)
    store.put(state)

    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function loadUploadState(
  fileId: string
): Promise<PersistedUpload | null> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const store = tx.objectStore(STORE_NAME)
    const req = store.get(fileId)

    req.onsuccess = () => {
      resolve(req.result ?? null)
    }

    req.onerror = () => reject(req.error)
  })
}

export async function clearUploadState(
  fileId: string
): Promise<void> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const store = tx.objectStore(STORE_NAME)
    store.delete(fileId)

    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}
