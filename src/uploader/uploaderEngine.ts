import { chunkFile } from "./chunking"
import { uploadChunkToServer } from "./mockServer"
import { transition, initialUploadState } from "./stateMachine"
import type { UploadState, UploadEvent } from "./stateMachine"
import type { ChunkedFile } from "./types"
import {
  saveUploadState,
  loadUploadState,
  clearUploadState,
} from "./persistence"

/* ============================================================
   Upload Orchestrator (Engine)
   ============================================================ */

export class UploaderEngine {
  private state: UploadState = initialUploadState
  private chunkedFile: ChunkedFile | null = null
  private readonly maxRetries = 3

  /* ---------- State Access ---------- */

  getState(): UploadState {
    return this.state
  }

  /* ---------- State Transition ---------- */

  private dispatch(event: UploadEvent): void {
    this.state = transition(this.state, event)
  }

  /* ---------- Public API ---------- */

 async start(file: File): Promise<void> {
  this.dispatch({ type: "SELECT_FILE" })

  try {
    this.dispatch({ type: "VALIDATION_OK" })

    this.chunkedFile = await chunkFile(file)

    this.dispatch({
      type: "CHUNKS_PREPARED",
      totalChunks: this.chunkedFile.totalChunks,
    })

    await this.uploadLoop()

    // ✅ SAFE: no narrowing here
    if (this.state.type === "verifying") {
      await this.verifyUpload()
    }
  } catch {
    this.dispatch({
      type: "FAIL",
      reason: "validation_failed",
    })
  }
}


  pause(): void {
    this.dispatch({ type: "PAUSE" })
  }

  resume(): void {
    this.dispatch({ type: "RESUME" })
    void this.uploadLoop()
  }

  cancel(): void {
    this.dispatch({ type: "CANCEL" })
  }

  
    async resumeFromDisk(file: File): Promise<void> {
    const fileId = `${file.name}-${file.size}-${file.lastModified}`

    const persisted = await loadUploadState(fileId)

    if (!persisted) {
        throw new Error("No persisted upload found for this file")
    }

    if (
        persisted.fileName !== file.name ||
        persisted.fileSize !== file.size
    ) {
        throw new Error("Persisted upload does not match selected file")
    }

    this.chunkedFile = await chunkFile(file)

    if (persisted.totalChunks !== this.chunkedFile.totalChunks) {
        throw new Error("Chunk count mismatch — refusing resume")
    }

    // Move engine into uploading state
    this.dispatch({
        type: "CHUNKS_PREPARED",
        totalChunks: this.chunkedFile.totalChunks,
    })

    // Manually restore progress
    ;(this.state as { type: "uploading"; currentChunk: number }).currentChunk =
        persisted.currentChunk

    await this.uploadLoop()

    if (this.state.type === "verifying") {
        await this.verifyUpload()
    }
    }

  /* ---------- Core Upload Loop ---------- */

  private async uploadLoop(): Promise<void> {
  if (!this.chunkedFile) return
  if (this.state.type !== "uploading") return

  while (this.state.type === "uploading") {
    const { currentChunk } = this.state
    const chunk = this.chunkedFile.chunks[currentChunk]

    if (!chunk) {
      return
    }

    let attempt = 0

    while (attempt < this.maxRetries) {
      const result = await uploadChunkToServer({
        fileId: this.chunkedFile.fileId,
        chunkIndex: chunk.index,
        checksum: chunk.checksum,
      })

      if (result.ok) {
        this.dispatch({ type: "CHUNK_UPLOADED" })
        break
      }

      attempt++
      this.dispatch({ type: "RETRY", attempt })

      if (attempt >= this.maxRetries) {
        this.dispatch({
          type: "FAIL",
          reason: "retry_exhausted",
        })
        return
      }

      await backoff(attempt)
    }
  }
}


  /* ---------- Verification ---------- */

  private async verifyUpload(): Promise<void> {
    // Mock backend → deterministic verification
    await Promise.resolve()
    this.dispatch({ type: "VERIFY_COMPLETE" })
  }
}

/* ============================================================
   Deterministic Retry Backoff
   ============================================================ */

function backoff(attempt: number): Promise<void> {
  const delayMs = attempt * 500
  return new Promise(resolve => setTimeout(resolve, delayMs))
}

