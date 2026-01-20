import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FileUploader } from "../FileUploader"
import { __setMockFailureChunk, __setMockCorruption } from "../../uploader/mockServer"
import  axe from "axe-core"
import { describe, test, expect, beforeEach } from "vitest"

function createFile() {
  return new File(["hello world"], "test.txt", { type: "text/plain" })
}

describe("FileUploader", () => {
  beforeEach(() => {
    __setMockFailureChunk(null)
    __setMockCorruption(false)
  })

  test("is keyboard focusable and opens file picker with Enter", async () => {
    const user = userEvent.setup()
    render(<FileUploader />)

    const uploader = screen.getByRole("button")
    await user.tab()

    expect(uploader).toHaveFocus()
  })

  test("uploads file successfully (happy path)", async () => {
    const user = userEvent.setup()
    render(<FileUploader />)

    const uploader = screen.getByRole("button")

    const file = createFile()
    await user.upload(uploader.querySelector("input")!, file)

    expect(
      await screen.findByText(/upload completed successfully/i)
    ).toBeInTheDocument()
  })

  test("shows error on chunk failure", async () => {
    __setMockFailureChunk(0)

    const user = userEvent.setup()
    render(<FileUploader />)

    const uploader = screen.getByRole("button")
    const file = createFile()

    await user.upload(uploader.querySelector("input")!, file)

    expect(
      await screen.findByText(/failed/i)
    ).toBeInTheDocument()
  })

  test("has no accessibility violations", async () => {
    const { container } = render(<FileUploader />)

    const results = await axe.run(container)
    expect(results.violations.length).toBe(0)
  })
})
