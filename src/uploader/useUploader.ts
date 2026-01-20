import { useEffect, useRef, useState } from "react"
import type { UploadState } from "./stateMachine"
import {
  createUploaderController,
  type UploaderController,
} from "./uploaderController"

export interface UseUploaderResult {
  state: UploadState
  start(file: File): Promise<void>
  pause(): void
  resume(): void
  cancel(): void
  resumeFromDisk(file: File): Promise<void>
}

export function useUploader(): UseUploaderResult {
  const controllerRef = useRef<UploaderController | null>(null)
  const [state, setState] = useState<UploadState>({ type: "idle" })

  if (!controllerRef.current) {
    controllerRef.current = createUploaderController()
  }

  const controller = controllerRef.current

  // Polling-based sync (explicit, simple, explainable)
  useEffect(() => {
    let frame: number

    const sync = () => {
      const next = controller.getState()
      setState(next)
      frame = requestAnimationFrame(sync)
    }

    sync()
    return () => cancelAnimationFrame(frame)
  }, [controller])

  return {
    state,
    start: controller.start,
    pause: controller.pause,
    resume: controller.resume,
    cancel: controller.cancel,
    resumeFromDisk: controller.resumeFromDisk,
  }
}
