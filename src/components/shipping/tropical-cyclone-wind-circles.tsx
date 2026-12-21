import type { TropicalCycloneSummary, TropicalCycloneWindSector } from "@shared/shipping"
import { formatDate } from "./format"

const directions: Record<string, string> = {
  北: "北",
  北東: "东北",
  東: "东",
  南東: "东南",
  南: "南",
  南西: "西南",
  西: "西",
  北西: "西北",
  全域: "全域",
  north: "北",
  northeast: "东北",
  east: "东",
  southeast: "东南",
  south: "南",
  southwest: "西南",
  west: "西",
  northwest: "西北",
  all: "全域",
}

function describeSector({ direction, km, nm }: TropicalCycloneWindSector) {
  const heading = direction && Object.prototype.hasOwnProperty.call(directions, direction.toLowerCase()) ? directions[direction.toLowerCase()] : direction
  const radius = [km === undefined ? null : `${km} 公里`, nm === undefined ? null : `${nm} 海里`].filter(Boolean).join(" / ")
  return `${heading ?? "方向未提供"} ${radius || "未提供"}`
}

export function TropicalCycloneWindCircles({ data }: { data: NonNullable<TropicalCycloneSummary["windCircles"]> }) {
  return (
    <section className="mt-3 border-t border-white/5 pt-2 text-xs" aria-label="日本气象厅风圈" data-testid="jma-wind-circles">
      <p className="font-medium">日本气象厅风圈</p>
      <p className="mt-1 op-70">
        资料发布
        {" "}
        <time dateTime={data.issuedAt}>{formatDate(data.issuedAt)}</time>
      </p>
      <ol className="mt-2 space-y-2">
        {data.rows.map(row => (
          <li key={`${row.kind}-${row.validAt}`} data-testid="jma-wind-circle-row" data-kind={row.kind}>
            <p className="font-medium">
              {row.kind === "analysis" ? "实况" : "预报"}
              {" · 有效时间 "}
              <time dateTime={row.validAt}>{formatDate(row.validAt)}</time>
            </p>
            <dl className="mt-1 space-y-0.5 op-80">
              <div data-area="gale" className="flex flex-wrap gap-x-2">
                <dt>强风区</dt>
                <dd>{row.gale.length ? row.gale.map(describeSector).join(" · ") : "未提供"}</dd>
              </div>
              <div data-area="storm" className="flex flex-wrap gap-x-2">
                <dt>{row.kind === "analysis" ? "暴风区" : "暴风警戒区"}</dt>
                <dd>{row.storm.length ? row.storm.map(describeSector).join(" · ") : "未提供"}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
      <p className="mt-2 op-70">风圈为天气资料，港口停工以公告为准。</p>
    </section>
  )
}
