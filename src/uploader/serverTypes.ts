/* ============================================================
   Mock server contract types
   ============================================================ */

export type ServerUploadResult =
  | { ok: true }
  | {
      ok: false
      reason: ServerFailureReason
    }

export type ServerFailureReason =
  | "checksum_mismatch"
  | "server_error"
  | "chunk_already_uploaded"

export interface UploadChunkRequest {
  fileId: string
  chunkIndex: number
  checksum: string
}
