import { load } from "cheerio"
import { capturePolicyPageEvidence } from "#/intel/policy-page-evidence"
import { extractDatedParagraphs } from "#/intel/policy-page-diff"
import { licensedBlocks } from "#/intel/content-license"

/** Consume the existing full HTML response in memory and pass only licensed blocks and derived evidence to storage. */
export function extractTikTokPolicyPage(html: string) {
  if (!/<html(?:\s[^>]*)?>/i.test(html) || !/<body(?:\s[^>]*)?>.*<\/body>\s*<\/html>\s*$/is.test(html)) return undefined
  const $ = load(html)
  $("script, style, template").remove()
  const title = ($("main h1").first().text().trim() || $("title").first().text().trim()).replace(/\s+/g, " ").slice(0, 300)
  if (!title) return undefined
  const paragraphs = extractDatedParagraphs($("main").first().html() ?? $("body").html() ?? "")
  if (!paragraphs.length) return undefined
  const blocks = licensedBlocks("excerpt", title, paragraphs.map(paragraph => paragraph.text).join("\n"))
  const policyPageEvidence = capturePolicyPageEvidence(paragraphs, blocks.find(block => block.type === "excerpt")?.text)
  return policyPageEvidence ? { title, blocks, policyPageEvidence } : undefined
}
