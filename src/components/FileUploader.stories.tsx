import type { Meta, StoryObj } from "@storybook/react"
import { FileUploader } from "./FileUploader"
import {
  __setMockFailureChunk,
  __setMockCorruption,
} from "../uploader/mockServer"

const meta: Meta<typeof FileUploader> = {
  title: "Uploader/FileUploader",
  component: FileUploader,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta

/* =========================
   Happy path
   ========================= */
export const HappyPath: StoryObj<typeof FileUploader> = {
  play: () => {
    __setMockFailureChunk(null)
    __setMockCorruption(false)
  },
}

/* =========================
   Keyboard only
   ========================= */
export const KeyboardOnly: StoryObj<typeof FileUploader> = {
  play: async ({ canvasElement }) => {
    canvasElement.focus()
  },
}

/* =========================
   Chunk failure
   ========================= */
export const ChunkFailure: StoryObj<typeof FileUploader> = {
  play: () => {
    __setMockFailureChunk(0)
  },
}

/* =========================
   Retry exhaustion
   ========================= */
export const RetryExhaustion: StoryObj<typeof FileUploader> = {
  play: () => {
    __setMockFailureChunk(0)
  },
}

/* =========================
   Corrupted chunk
   ========================= */
export const CorruptedChunk: StoryObj<typeof FileUploader> = {
  play: () => {
    __setMockCorruption(true)
  },
}
