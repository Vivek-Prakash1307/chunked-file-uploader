/* ============================================================
   Persistence domain types
   ============================================================ */

export interface PersistedUpload {
  fileId: string
  fileName: string
  fileSize: number
  totalChunks: number
  currentChunk: number
  updatedAt: number
}
