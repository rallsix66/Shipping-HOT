import { createHash } from "node:crypto"
import type { Database } from "db0"
import { shutdownAffectsDay, validateShutdownCalendarInput } from "@shared/shutdown-calendar"
import type { ShutdownCalendarEvent } from "@shared/shutdown-calendar"

/** Notice-backed civil dates in ops_calendar_event. No provider or operational readiness effects. */
export class ShutdownCalendarRepository {
  constructor(private readonly db: Database) {}

  async listForYear(year: number): Promise<ShutdownCalendarEvent[]> {
    const firstDay = `${year}-01-01`
    const rows = await this.db.prepare(
      "SELECT id, country_code, category, title, notes, starts_at, ends_at, basis_ref FROM ops_calendar_event WHERE category IN ('port_shutdown','customs_shutdown') AND starts_at < ? AND COALESCE(ends_at, starts_at) >= ? ORDER BY starts_at, country_code, title, id",
    ).all(`${year + 1}-01-01`, firstDay) as {
      id: string
      country_code: string
      category: string
      title: string
      notes: string | null
      starts_at: string
      ends_at: string | null
      basis_ref: string | null
    }[]
    return rows.flatMap((row) => {
      const parsed = validateShutdownCalendarInput({
        countryCode: row.country_code,
        facilityKind: row.category === "port_shutdown" ? "port" : "customs",
        facilityName: row.title,
        operation: row.notes,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        sourceUrl: row.basis_ref,
      })
      if (!parsed.ok || (parsed.value.endsAt?.startsWith(firstDay) && !shutdownAffectsDay(parsed.value, firstDay))) return []
      return [{ id: row.id, ...parsed.value }]
    })
  }

  async insertManual(input: Omit<ShutdownCalendarEvent, "id">, now: string): Promise<ShutdownCalendarEvent> {
    const id = `shutdown:manual:${createHash("sha256").update(JSON.stringify(input)).digest("hex")}`
    const category = input.facilityKind === "port" ? "port_shutdown" : "customs_shutdown"
    await this.db.prepare(
      "INSERT INTO ops_calendar_event (id, country_code, title, starts_at, ends_at, category, basis_kind, basis_ref, confirmation_status, notes, created_at, updated_at, entry_kind) VALUES (?, ?, ?, ?, ?, ?, 'manual', ?, 'pending', ?, ?, ?, 'manual') ON CONFLICT(id) DO NOTHING",
    ).run(id, input.countryCode, input.facilityName, input.startsAt, input.endsAt, category, input.sourceUrl, input.operation, now, now)
    return { id, ...input }
  }
}
