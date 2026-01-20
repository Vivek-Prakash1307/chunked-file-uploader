import { UploaderEngine } from "./uploaderEngine"
import type { UploadState } from "./stateMachine"

export interface UploaderController {
  getState(): UploadState
  start(file: File): Promise<void>
  pause(): void
  resume(): void
  cancel(): void
  resumeFromDisk(file: File): Promise<void>
}

export function createUploaderController(): UploaderController {
  const engine = new UploaderEngine()

  return {
    getState() {
      return engine.getState()
    },
    start(file: File) {
      return engine.start(file)
    },
    pause() {
      engine.pause()
    },
    resume() {
      engine.resume()
    },
    cancel() {
      engine.cancel()
    },
    resumeFromDisk(file: File) {
      return engine.resumeFromDisk(file)
    },
  }
}
