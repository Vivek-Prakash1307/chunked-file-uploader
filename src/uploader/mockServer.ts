import type {
  UploadChunkRequest,
  ServerUploadResult,
} from "./serverTypes"

let forcedFailureChunk: number | null = null
let forceCorruption = false



/* ============================================================
   In-memory mock server state
   ============================================================ */

interface StoredChunk {
  checksum: string
}

const uploadedChunks = new Map<string, Map<number, StoredChunk>>()

/* ============================================================
   Deterministic latency helper
   ============================================================ */

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/* ============================================================
   Mock upload endpoint
   ============================================================ */



let forcedFailureChunkIndex: number | null = null
let forceChecksumCorruption = false

export function __setMockFailureChunk(index: number | null) {
  forcedFailureChunkIndex = index
}

export function __setMockCorruption(enabled: boolean) {
  forceChecksumCorruption = enabled
}

export async function uploadChunkToServer(
  request: UploadChunkRequest,
  options?: {
    failChunkIndex?: number
    latencyMs?: number
  }
): Promise<ServerUploadResult> {
  const latency = options?.latencyMs ?? 400
  await delay(latency)

  const { fileId, chunkIndex, checksum } = request

  let fileChunks = uploadedChunks.get(fileId)
  if (!fileChunks) {
    fileChunks = new Map()
    uploadedChunks.set(fileId, fileChunks)
  }

  const existing = fileChunks.get(chunkIndex)
  if (existing) {
    if (existing.checksum === checksum) {
      return { ok: true }
    }
    return { ok: false, reason: "checksum_mismatch" }
  }

   // 🔴 STORYBOOK-ONLY FORCED FAILURE
  if (forcedFailureChunkIndex === chunkIndex) {
    return { ok: false, reason: "server_error" }
  }

  // 🔴 STORYBOOK-ONLY CORRUPTION
  if (forceChecksumCorruption) {
    return { ok: false, reason: "checksum_mismatch" }
  }

  if (options?.failChunkIndex === chunkIndex) {
    return { ok: false, reason: "server_error" }
  }

  fileChunks.set(chunkIndex, { checksum })

  return { ok: true }
}

/* ============================================================
   Server reset (used for tests & stories later)
   ============================================================ */

export function resetMockServer(): void {
  uploadedChunks.clear()
}

