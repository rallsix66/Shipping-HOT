import { resolve } from "node:path"
import process from "node:process"
import { IntelRepository } from "#/database/intel"
import { createBoundedOpenAiHttpTransport } from "#/intel/llm/openai-compatible-http"
import { createManualIdentifyAdmissionReader } from "#/intel/manual-identify-authority"
import { createManualIdentifyHandler } from "#/intel/manual-identify-http"
import { FileSecretStore } from "#/secrets/file-secret-store"

// The primary Nitro SQLite connection uses .data/shipping-hot-v3.sqlite3 under cwd.
export default createManualIdentifyHandler(() => {
  const db = useDatabase()
  return {
    db,
    secretStore: new FileSecretStore(),
    findAdmission: createManualIdentifyAdmissionReader(new IntelRepository(db), resolve(process.cwd(), ".data", "shipping-hot-v3.sqlite3")),
    transport: baseUrl => createBoundedOpenAiHttpTransport({ baseUrl, fetch: globalThis.fetch, timeoutMs: 30_000, maxResponseBytes: 64 * 1024 }),
  }
})
