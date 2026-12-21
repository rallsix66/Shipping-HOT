import { createError, defineEventHandler, readBody } from "h3"
import { validateShutdownCalendarInput } from "@shared/shutdown-calendar"
import { ShutdownCalendarRepository } from "#/database/shutdown-calendar"

export default defineEventHandler(async (event) => {
  const parsed = validateShutdownCalendarInput(await readBody(event))
  if (!parsed.ok) throw createError({ statusCode: 422, statusMessage: parsed.code })
  return new ShutdownCalendarRepository(useDatabase()).insertManual(parsed.value, new Date().toISOString())
})
