/* ============================================================
   SHA-256 checksum calculation using Web Crypto API
   ============================================================ */

export async function calculateChecksum(
  buffer: ArrayBuffer
): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer)
  const hashBytes = new Uint8Array(hashBuffer)

  let hex = ""
  for (const byte of hashBytes) {
    hex += byte.toString(16).padStart(2, "0")
  }

  return hex
}
