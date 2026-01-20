/* ============================================================
   Shared uploader domain types
   ============================================================ */

export type ChunkIndex = number

export interface ChunkMeta {
  index: ChunkIndex
  offset: number
  size: number
  checksum: string
}

export interface ChunkedFile {
  fileId: string
  fileName: string
  fileSize: number
  chunkSize: number
  totalChunks: number
  chunks: ChunkMeta[]
}
