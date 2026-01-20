import { calculateChecksum } from "./checksum"
import type { ChunkMeta, ChunkedFile } from "./types"

/* ============================================================
   Deterministic file chunking
   ============================================================ */

export const DEFAULT_CHUNK_SIZE = 1 * 1024 * 1024 // 1 MB

export async function chunkFile(
  file: File,
  chunkSize: number = DEFAULT_CHUNK_SIZE
): Promise<ChunkedFile> {
  if (chunkSize <= 0) {
    throw new Error("Chunk size must be greater than zero")
  }

  const totalChunks = Math.ceil(file.size / chunkSize)
  const chunks: ChunkMeta[] = []

  for (let index = 0; index < totalChunks; index++) {
    const offset = index * chunkSize
    const blob = file.slice(offset, offset + chunkSize)
    const buffer = await blob.arrayBuffer()
    const checksum = await calculateChecksum(buffer)

    chunks.push({
      index,
      offset,
      size: blob.size,
      checksum,
    })
  }

  return {
    fileId: generateFileId(file),
    fileName: file.name,
    fileSize: file.size,
    chunkSize,
    totalChunks,
    chunks,
  }
}

/* ============================================================
   File identity (resume-safe)
   ============================================================ */

function generateFileId(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`
}

