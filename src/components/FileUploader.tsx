import { useEffect, useRef } from "react"
import { useUploader } from "../uploader/useUploader"

export function FileUploader() {
  const { state, start, pause, resume, cancel } = useUploader()
  const inputRef = useRef<HTMLInputElement>(null)
  const liveRef = useRef<HTMLDivElement>(null)

  // Screen reader announcements
  useEffect(() => {
    if (!liveRef.current) return

    let message = ""

    switch (state.type) {
      case "uploading":
        message = `Uploading chunk ${state.currentChunk + 1} of ${state.totalChunks}`
        break
      case "verifying":
        message = "Verifying upload"
        break
      case "completed":
        message = "Upload completed successfully"
        break
      case "failed":
        message = `Upload failed: ${state.reason}`
        break
    }

    liveRef.current.textContent = message
  }, [state])

  function onFiles(files: FileList | null) {
    if (!files) return

    const file = files.item(0)
    if (!file) return

    void start(file)
    }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    onFiles(e.dataTransfer.files)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      inputRef.current?.click()
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-describedby="uploader-instructions"
        onDrop={onDrop}
        onDragOver={e => e.preventDefault()}
        onKeyDown={onKeyDown}
        style={{
          border: "2px dashed var(--color-border)",
          padding: "var(--space-4)",
          borderRadius: "var(--radius-sm)",
        }}
      >
        <p id="uploader-instructions">
          Drag & drop a file, press Enter, or paste
        </p>

        <input
          ref={inputRef}
          type="file"
          hidden
          onChange={e => onFiles(e.target.files)}
        />
      </div>

      <div aria-live="polite" ref={liveRef} />

      {state.type === "uploading" && (
        <>
          <button onClick={pause}>Pause</button>
          <button onClick={cancel}>Cancel</button>
        </>
      )}

      {state.type === "paused" && (
        <button onClick={resume}>Resume</button>
      )}
    </div>
  )
}
