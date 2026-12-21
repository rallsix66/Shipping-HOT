import { createError, defineEventHandler, getQuery } from "h3"
import { isShutdownCalendarYear } from "@shared/shutdown-calendar"
import type { ShutdownCalendarResponse } from "@shared/shutdown-calendar"
import { ShutdownCalendarRepository } from "#/database/shutdown-calendar"

export default defineEventHandler(async (event): Promise<ShutdownCalendarResponse> => {
  const rawYear = getQuery(event).year
  const year = rawYear === undefined ? new Date().getFullYear() : typeof rawYear === "string" && /^\d{4}$/.test(rawYear) ? Number(rawYear) : Number.NaN
  if (!isShutdownCalendarYear(year)) throw createError({ statusCode: 400, statusMessage: "invalid_shutdown_year" })
  return { year, events: await new ShutdownCalendarRepository(useDatabase()).listForYear(year) }
})
