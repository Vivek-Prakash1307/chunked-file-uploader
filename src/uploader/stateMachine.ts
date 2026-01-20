/* ============================================================
   Upload State Machine
   ------------------------------------------------------------
   This file models the uploader as a deterministic state machine.
   There is NO UI and NO side effects here.
   ============================================================ */

/* ---------- Upload States ---------- */

export type UploadState =
  | { type: "idle" }
  | { type: "validating" }
  | { type: "preparing_chunks" }
  | {
      type: "uploading"
      currentChunk: number
      totalChunks: number
    }
  | {
      type: "paused"
      currentChunk: number
      totalChunks: number
    }
  | {
      type: "retrying"
      currentChunk: number
      totalChunks: number
      attempt: number
    }
  | { type: "verifying" }
  | { type: "completed" }
  | {
      type: "failed"
      reason: UploadFailureReason
    }
  | { type: "cancelled" }

/* ---------- Failure Reasons ---------- */

export type UploadFailureReason =
  | "validation_failed"
  | "checksum_mismatch"
  | "network_error"
  | "retry_exhausted"

/* ---------- Upload Events ---------- */

export type UploadEvent =
  | { type: "SELECT_FILE" }
  | { type: "VALIDATION_OK" }
  | { type: "VALIDATION_FAILED" }
  | { type: "CHUNKS_PREPARED"; totalChunks: number }
  | { type: "CHUNK_UPLOADED" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "RETRY"; attempt: number }
  | { type: "FAIL"; reason: UploadFailureReason }
  | { type: "VERIFY_COMPLETE" }
  | { type: "CANCEL" }

/* ---------- Initial State ---------- */

export const initialUploadState: UploadState = { type: "idle" }

/* ---------- State Transition Function ---------- */

export function transition(
  state: UploadState,
  event: UploadEvent
): UploadState {
  switch (state.type) {
    case "idle": {
      if (event.type === "SELECT_FILE") {
        return { type: "validating" }
      }
      return state
    }

    case "validating": {
      if (event.type === "VALIDATION_OK") {
        return { type: "preparing_chunks" }
      }
      if (event.type === "VALIDATION_FAILED") {
        return {
          type: "failed",
          reason: "validation_failed",
        }
      }
      return state
    }

    case "preparing_chunks": {
      if (event.type === "CHUNKS_PREPARED") {
        return {
          type: "uploading",
          currentChunk: 0,
          totalChunks: event.totalChunks,
        }
      }
      return state
    }

    case "uploading": {
      if (event.type === "CHUNK_UPLOADED") {
        const nextChunk = state.currentChunk + 1

        if (nextChunk >= state.totalChunks) {
          return { type: "verifying" }
        }

        return {
          ...state,
          currentChunk: nextChunk,
        }
      }

      if (event.type === "PAUSE") {
        return {
          type: "paused",
          currentChunk: state.currentChunk,
          totalChunks: state.totalChunks,
        }
      }

      if (event.type === "FAIL") {
        return {
          type: "failed",
          reason: event.reason,
        }
      }

      return state
    }

    case "paused": {
      if (event.type === "RESUME") {
        return {
          type: "uploading",
          currentChunk: state.currentChunk,
          totalChunks: state.totalChunks,
        }
      }

      if (event.type === "CANCEL") {
        return { type: "cancelled" }
      }

      return state
    }

    case "retrying": {
      if (event.type === "RETRY") {
        return {
          type: "uploading",
          currentChunk: state.currentChunk,
          totalChunks: state.totalChunks,
        }
      }

      if (event.type === "FAIL") {
        return {
          type: "failed",
          reason: event.reason,
        }
      }

      return state
    }

    case "verifying": {
      if (event.type === "VERIFY_COMPLETE") {
        return { type: "completed" }
      }

      if (event.type === "FAIL") {
        return {
          type: "failed",
          reason: event.reason,
        }
      }

      return state
    }

    case "failed": {
      if (event.type === "RETRY") {
        return {
          type: "retrying",
          currentChunk: 0,
          totalChunks: 0,
          attempt: event.attempt,
        }
      }

      return state
    }

    case "cancelled":
    case "completed": {
      return state
    }

    default: {
      // Exhaustive check (TypeScript strict)
      const _exhaustive: never = state
      return _exhaustive
    }
  }
}
