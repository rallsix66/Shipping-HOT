import { defineEventHandler, readBody } from "h3"
import type { H3Event } from "h3"
import type { ManualIdentifyResponse } from "@shared/manual-identify"
import { identifyManualNotice, parseManualIdentifyInput } from "#/intel/manual-identify"
import type { ManualIdentifyDependencies } from "#/intel/manual-identify"

export function createManualIdentifyHandler(dependencies: (event: H3Event) => ManualIdentifyDependencies | Promise<ManualIdentifyDependencies>) {
  return defineEventHandler(async (event): Promise<ManualIdentifyResponse> => {
    try {
      const input = parseManualIdentifyInput(await readBody(event))
      if (!input) return { ok: false, code: "invalid_manual_identify_input" }
      return await identifyManualNotice(input, await dependencies(event))
    } catch {
      return { ok: false, code: "manual_identify_unavailable" }
    }
  })
}
