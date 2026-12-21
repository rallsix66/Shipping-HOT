/** Single-run external approval ingress. No grant writer, importer, default approval or HTTP. */
import { readFile, realpath, stat } from "node:fs/promises"
import { dirname, isAbsolute, normalize } from "node:path"
import type { IntelRepository } from "#/database/intel"
import { readIntelMaterial } from "#/intel/material-read"
import { readClipAudit } from "#/intel/manual-license"
import { EVIDENCE_BUNDLE_SCHEMA, evidenceFileHash, modelServiceIdFor } from "#/intel/llm/explicit-evidence"
import { MODEL_USE_VERIFY_STEPS, parseStrictInstant, tryVerifyExactVersionEvidence, validateTrustedEvidenceShape } from "#/intel/llm/exact-version-evidence-verifier"
import type { TrustedModelUseEvidence } from "#/intel/llm/exact-version-evidence-verifier"
import { contractHash, narrowContentScope, scopedMaterialPayload } from "#/intel/llm/explicit-analysis-contract"
import type { AnalyzeStepAuthorizer, ExplicitAnalysisPlan } from "#/intel/llm/explicit-analysis-contract"

export const REAL_ANALYSIS_PURPOSE = "shipping_intelligence_analysis"
export const MANUAL_IDENTIFY_PURPOSE = "shipping_manual_notice_form_identify"
type ReviewPurpose = typeof REAL_ANALYSIS_PURPOSE | typeof MANUAL_IDENTIFY_PURPOSE

interface PinnedApprovalFile {
  path: string
  sha256: string
}

/** Stable main-file identity survives normal SQLite writes; a copied/replaced file does not. */
export interface RealRuntimeBinding {
  directoryRealPath: string
  databaseRealPath: string
  databaseIdentity: { dev: string, ino: string }
}

/** Populated only after an external decision has reviewed the actual source/use basis. */
export interface ReviewedRealAdmission {
  approvalId: string
  reviewedBy: string
  externalDecisionRef: string
  approvedAt: string
  /** One exact local environment, not every child of the permitted runtime root. */
  runtimeBinding: RealRuntimeBinding
  originalUseBasis: PinnedApprovalFile & { summary: string }
  originalMaterial: PinnedApprovalFile & { locator: string }
  sourceCatalogId: string
  itemId: string
  versionId: string
  contentHash: string
  /** Hash of the exact scoped {title,bodyText}, not of a whole readable body. */
  payloadHash: string
  bundleSha256: string
  evidenceId: string
  modelServiceId: string
  /** The independent review defines which workflow can use this material. */
  purpose: ReviewPurpose
  allowedContentScope: "excerpt" | "full_text"
  validFrom: string
  validUntil: string | null
  revokedAt: string | null
  /** Separate, explicit permission to spend on this exact execution/plan. */
  executionApproval: null | {
    executionId: string
    planFingerprint: string
    externalDecisionRef: string
    approvedAt: string
    validUntil: string
    maxEstimatedCost: number
    currency: string
    maximumRequests: 5
  }
}

/**
 * User-authorized one-off Shekou snapshot; this is not a website license or a general grant.
 * The external decision, exact material, service and runtime are pinned below.
 * Neither the CLI manifest nor an evidence package can populate this authority.
 */
const APPROVED_REAL_ADMISSIONS: readonly ReviewedRealAdmission[] = Object.freeze<ReviewedRealAdmission[]>([{
  approvalId: "shekou-1199-user-exception-20261117-001",
  reviewedBy: "user explicit decision, recorded by execution agent",
  externalDecisionRef: "current-chat: exact Shekou single-run exception + 10 CNY budget confirmation",
  approvedAt: "2026-11-17T07:28:41.235Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r3-shekou-real-first-run-20261117\\user-cny-execution-decision.md",
    sha256: "9afef5d4d777303556f79bfe02796daf6668eab9b24c0288a04a90e7b7deff30",
    summary: "User-authorized exception only for this exact historical title and 147-character excerpt, official DeepSeek and one bounded run. No website AI permission claimed. Single-run/monthly pool ceilings 10 CNY; at most five requests, zero paid retries.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/1199\"] closest .item: normalized .bus_title (38 chars) + .bus_desc (147 chars); not 202-char Feed summary",
  },
  sourceCatalogId: "CN-P09",
  itemId: "390f7235-9fc0-4b5f-a5ed-8b4b05bedad0",
  versionId: "49fece2b-56e2-40f3-9635-7131078250f7",
  contentHash: "cb783ed3aa6d299974d42bba8c5cc13382b73da16bd2a38bbbaaf4d3985f436f",
  payloadHash: "bf7a9877512719ea149f6399a76d0da8616965d0a64dbccc7bed5abde2ad360a",
  bundleSha256: "0350218c7387fc264159bfa65705c804b25924d1317a823bc03f7dce7727a1eb",
  evidenceId: "shekou-1199-user-oneoff-excerpt-20261117-001",
  modelServiceId: "{\"providerId\":\"shekou-1199-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"shekou-1199-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-17T07:28:41.235Z",
  validUntil: "2026-11-17T09:28:41.235Z",
  revokedAt: null,
  executionApproval: {
    executionId: "shekou-1199-real-001",
    planFingerprint: "3a75058e40852a96f5792c05a398f32712e15852738989ba0f17428284ffd65d",
    externalDecisionRef: "current-chat: execute one exact Shekou run; user CNY budget confirmation 10 yuan for run and dedicated pool",
    approvedAt: "2026-11-17T07:30:09.727Z",
    validUntil: "2026-11-17T09:28:41.235Z",
    maxEstimatedCost: 10,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\shekou-1199-001",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\shekou-1199-001\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "1407374883570015",
    },
  },
}, {
  approvalId: "r3-accuracy-a02-user-20261117-001",
  reviewedBy: "user explicit batch decision, recorded by execution agent",
  externalDecisionRef: "current-chat: A02-A07 exact title/excerpt single batch, 0.40 CNY each / 2.40 CNY total / 30 calls / zero paid retries",
  approvedAt: "2026-11-17T09:31:46.056Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r3-small-sample-preparation-20261117\\user-batch-execution-decision.md",
    sha256: "7f50dc4053490ff969c9864a677ea57fd77f4a84ce7b4204a3ef809d679f6323",
    summary: "User approved only A02 as part of six exact materials and one batch. No website license claimed. DeepSeek flash thinking disabled; one shipping intelligence purpose; 0.40 CNY run and dedicated pool, batch ceilings 2.40 CNY/30 requests, zero paid retries. Human reference answers unconfirmed; no accuracy reporting.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/1200\"] closest .item; normalized .bus_title + complete normalized .bus_desc; title 23 / excerpt 131 chars",
  },
  sourceCatalogId: "CN-P09",
  itemId: "b3c1c3a0-60af-4815-92f7-2b7d71d97262",
  versionId: "9a7d57df-53d5-4c26-b1ca-a58fc0ec8705",
  contentHash: "029c3aa09d1d95d9c94ae634cd7bf3baee647874f46973d85ebe7e711eff887a",
  payloadHash: "19501be940da30c8e79653e87a9d29366c5614146228ccb4b9b394f2dc2ba5aa",
  bundleSha256: "1da3775a6007efb48867ead327a6611d213f9c3f548244eed7cb26f2f2853950",
  evidenceId: "r3-accuracy-a02-excerpt-20261117-001",
  modelServiceId: "{\"providerId\":\"r3-accuracy-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"r3-accuracy-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-17T09:31:46.056Z",
  validUntil: "2026-11-17T11:31:46.056Z",
  revokedAt: null,
  executionApproval: {
    executionId: "r3-accuracy-a02-001",
    planFingerprint: "f590ca687b10fae588152005f9572b52845821809979c26c164195a380600754",
    externalDecisionRef: "current-chat: user approved A02-A07 one batch, 0.40 CNY each / 2.40 CNY total / maximum30 / zero paid retries; references remain unconfirmed",
    approvedAt: "2026-11-17T09:36:42.970Z",
    validUntil: "2026-11-17T11:31:46.056Z",
    maxEstimatedCost: 0.4,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a02",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a02\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "9007199257538618",
    },
  },
}, {
  approvalId: "r3-accuracy-a03-user-20261117-001",
  reviewedBy: "user explicit batch decision, recorded by execution agent",
  externalDecisionRef: "current-chat: A02-A07 exact title/excerpt single batch, 0.40 CNY each / 2.40 CNY total / 30 calls / zero paid retries",
  approvedAt: "2026-11-17T09:31:46.056Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r3-small-sample-preparation-20261117\\user-batch-execution-decision.md",
    sha256: "7f50dc4053490ff969c9864a677ea57fd77f4a84ce7b4204a3ef809d679f6323",
    summary: "User approved only A03 as part of six exact materials and one batch. No website license claimed. DeepSeek flash thinking disabled; one shipping intelligence purpose; 0.40 CNY run and dedicated pool, batch ceilings 2.40 CNY/30 requests, zero paid retries. Human reference answers unconfirmed; no accuracy reporting.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/1202\"] closest .item; normalized .bus_title + complete normalized .bus_desc; title 17 / excerpt 215 chars",
  },
  sourceCatalogId: "CN-P09",
  itemId: "e0ac1bb8-e277-451d-99b0-25925b37a1ba",
  versionId: "fddebefe-2555-451a-9ba7-9716f1f7bf59",
  contentHash: "115faecad6fed7f8cd6dd7e16c43f378f50b0a3db83e786e895dd0c416ceeb15",
  payloadHash: "061be1e023c36a34ab318a05a35a04d6d881ffb09a5af51069d22fcff2f3493d",
  bundleSha256: "0e29a15770d76354289491d1e7a0c4174e82955bd077fc36f1bf297b6fb4c9fc",
  evidenceId: "r3-accuracy-a03-excerpt-20261117-001",
  modelServiceId: "{\"providerId\":\"r3-accuracy-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"r3-accuracy-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-17T09:31:46.056Z",
  validUntil: "2026-11-17T11:31:46.056Z",
  revokedAt: null,
  executionApproval: {
    executionId: "r3-accuracy-a03-001",
    planFingerprint: "286772d9d7774f53b082e15bd4662fa28b2dadf659b77ee98aceeb7e0ec6c124",
    externalDecisionRef: "current-chat: user approved A02-A07 one batch, 0.40 CNY each / 2.40 CNY total / maximum30 / zero paid retries; references remain unconfirmed",
    approvedAt: "2026-11-17T09:36:42.970Z",
    validUntil: "2026-11-17T11:31:46.056Z",
    maxEstimatedCost: 0.4,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a03",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a03\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "8444249304117349",
    },
  },
}, {
  approvalId: "r3-accuracy-a04-user-20261117-001",
  reviewedBy: "user explicit batch decision, recorded by execution agent",
  externalDecisionRef: "current-chat: A02-A07 exact title/excerpt single batch, 0.40 CNY each / 2.40 CNY total / 30 calls / zero paid retries",
  approvedAt: "2026-11-17T09:31:46.056Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r3-small-sample-preparation-20261117\\user-batch-execution-decision.md",
    sha256: "7f50dc4053490ff969c9864a677ea57fd77f4a84ce7b4204a3ef809d679f6323",
    summary: "User approved only A04 as part of six exact materials and one batch. No website license claimed. DeepSeek flash thinking disabled; one shipping intelligence purpose; 0.40 CNY run and dedicated pool, batch ceilings 2.40 CNY/30 requests, zero paid retries. Human reference answers unconfirmed; no accuracy reporting.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/1203\"] closest .item; normalized .bus_title + complete normalized .bus_desc; title 25 / excerpt 165 chars",
  },
  sourceCatalogId: "CN-P09",
  itemId: "49da0b39-84d5-4b65-a403-81d0493f253f",
  versionId: "b922a3ed-5e28-4fc3-8a73-91839de8694c",
  contentHash: "0d0d0d2691a68da4fdf3a4dde7b014b5d9301d200e3f458abf484d586ffdaafb",
  payloadHash: "d8958097697473dc71e4bf396f02d7ab26059bf2e94b9bf0ff3f8b45a3bf3e43",
  bundleSha256: "510fcc119ce1ae515beaa834412b25bd1096dcf143519b650eb7776226ff271a",
  evidenceId: "r3-accuracy-a04-excerpt-20261117-001",
  modelServiceId: "{\"providerId\":\"r3-accuracy-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"r3-accuracy-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-17T09:31:46.056Z",
  validUntil: "2026-11-17T11:31:46.056Z",
  revokedAt: null,
  executionApproval: {
    executionId: "r3-accuracy-a04-001",
    planFingerprint: "5c43a9643f2fdbd131b2f421e9d23ac6bcef2eb973ce2af8033f7a84d5c24284",
    externalDecisionRef: "current-chat: user approved A02-A07 one batch, 0.40 CNY each / 2.40 CNY total / maximum30 / zero paid retries; references remain unconfirmed",
    approvedAt: "2026-11-17T09:36:42.970Z",
    validUntil: "2026-11-17T11:31:46.056Z",
    maxEstimatedCost: 0.4,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a04",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a04\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "9570149210959996",
    },
  },
}, {
  approvalId: "r3-accuracy-a05-user-20261117-001",
  reviewedBy: "user explicit batch decision, recorded by execution agent",
  externalDecisionRef: "current-chat: A02-A07 exact title/excerpt single batch, 0.40 CNY each / 2.40 CNY total / 30 calls / zero paid retries",
  approvedAt: "2026-11-17T09:31:46.056Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r3-small-sample-preparation-20261117\\user-batch-execution-decision.md",
    sha256: "7f50dc4053490ff969c9864a677ea57fd77f4a84ce7b4204a3ef809d679f6323",
    summary: "User approved only A05 as part of six exact materials and one batch. No website license claimed. DeepSeek flash thinking disabled; one shipping intelligence purpose; 0.40 CNY run and dedicated pool, batch ceilings 2.40 CNY/30 requests, zero paid retries. Human reference answers unconfirmed; no accuracy reporting.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/1201\"] closest .item; normalized .bus_title + complete normalized .bus_desc; title 8 / excerpt 173 chars",
  },
  sourceCatalogId: "CN-P09",
  itemId: "8c4e5ebb-02ec-4eac-bfa6-055e97b9bf70",
  versionId: "86d39ded-57ab-4a9c-806c-34cb17e94b7b",
  contentHash: "068fbf4ec6be2a308f3ab339de03cb32c433f376e43cc5aa0f59349e23560de2",
  payloadHash: "a247a5b89ca93df37b2161c3008785d6a3a4120cf473fc439b43bf036b5e9648",
  bundleSha256: "4a7b213ae7f4064f78d4b45c393e739cac217f656540cebe251cf322bd485678",
  evidenceId: "r3-accuracy-a05-excerpt-20261117-001",
  modelServiceId: "{\"providerId\":\"r3-accuracy-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"r3-accuracy-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-17T09:31:46.056Z",
  validUntil: "2026-11-17T11:31:46.056Z",
  revokedAt: null,
  executionApproval: {
    executionId: "r3-accuracy-a05-001",
    planFingerprint: "f0fcc7e2e5630c431ceb742c8fd0e3b356734d4222ad051a80a7a1b724394ac2",
    externalDecisionRef: "current-chat: user approved A02-A07 one batch, 0.40 CNY each / 2.40 CNY total / maximum30 / zero paid retries; references remain unconfirmed",
    approvedAt: "2026-11-17T09:36:42.970Z",
    validUntil: "2026-11-17T11:31:46.056Z",
    maxEstimatedCost: 0.4,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a05",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a05\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "8162774327406805",
    },
  },
}, {
  approvalId: "r3-accuracy-a06-user-20261117-001",
  reviewedBy: "user explicit batch decision, recorded by execution agent",
  externalDecisionRef: "current-chat: A02-A07 exact title/excerpt single batch, 0.40 CNY each / 2.40 CNY total / 30 calls / zero paid retries",
  approvedAt: "2026-11-17T09:31:46.056Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r3-small-sample-preparation-20261117\\user-batch-execution-decision.md",
    sha256: "7f50dc4053490ff969c9864a677ea57fd77f4a84ce7b4204a3ef809d679f6323",
    summary: "User approved only A06 as part of six exact materials and one batch. No website license claimed. DeepSeek flash thinking disabled; one shipping intelligence purpose; 0.40 CNY run and dedicated pool, batch ceilings 2.40 CNY/30 requests, zero paid retries. Human reference answers unconfirmed; no accuracy reporting.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/2652\"] closest .item; normalized .bus_title + complete normalized .bus_desc; title 19 / excerpt 135 chars",
  },
  sourceCatalogId: "CN-P09",
  itemId: "322adeb5-653d-4a6e-bb1b-96d1359cb329",
  versionId: "0377a370-a017-4106-ad93-e6c07b6fd5f3",
  contentHash: "0521b07c6eb828b59d3fc0e1ec2915f11fa3f995afc51aafe8e356db2dc507e8",
  payloadHash: "90f6e476f363e9105da4e419b3ca70c3a1e35aabfd4d333ec3b3d134e5b89718",
  bundleSha256: "3122b577fd699957e829ef9c0a17a4c9dece5d42fe3565c1d22af70edd51d24b",
  evidenceId: "r3-accuracy-a06-excerpt-20261117-001",
  modelServiceId: "{\"providerId\":\"r3-accuracy-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"r3-accuracy-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-17T09:31:46.056Z",
  validUntil: "2026-11-17T11:31:46.056Z",
  revokedAt: null,
  executionApproval: {
    executionId: "r3-accuracy-a06-001",
    planFingerprint: "86de29bc70fbd4baca9d8d7358c01b86df7b659ba49a25fe265dc2a552c0dd08",
    externalDecisionRef: "current-chat: user approved A02-A07 one batch, 0.40 CNY each / 2.40 CNY total / maximum30 / zero paid retries; references remain unconfirmed",
    approvedAt: "2026-11-17T09:36:42.970Z",
    validUntil: "2026-11-17T11:31:46.056Z",
    maxEstimatedCost: 0.4,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a06",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a06\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "8162774327406815",
    },
  },
}, {
  approvalId: "r3-accuracy-a07-user-20261117-001",
  reviewedBy: "user explicit batch decision, recorded by execution agent",
  externalDecisionRef: "current-chat: A02-A07 exact title/excerpt single batch, 0.40 CNY each / 2.40 CNY total / 30 calls / zero paid retries",
  approvedAt: "2026-11-17T09:31:46.056Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r3-small-sample-preparation-20261117\\user-batch-execution-decision.md",
    sha256: "7f50dc4053490ff969c9864a677ea57fd77f4a84ce7b4204a3ef809d679f6323",
    summary: "User approved only A07 as part of six exact materials and one batch. No website license claimed. DeepSeek flash thinking disabled; one shipping intelligence purpose; 0.40 CNY run and dedicated pool, batch ceilings 2.40 CNY/30 requests, zero paid retries. Human reference answers unconfirmed; no accuracy reporting.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/1204\"] closest .item; normalized .bus_title + first116 Unicode characters of normalized .bus_desc, trim; title 7 / excerpt 116 chars",
  },
  sourceCatalogId: "CN-P09",
  itemId: "8ab4c858-5f90-453f-9727-96514c2ddfc3",
  versionId: "828dcf1c-effb-4908-845e-95af0d69c2a3",
  contentHash: "6ece464ccc78e3778d6ab0511ad9e911230c1c78fae447711e55c668800f947e",
  payloadHash: "0e1ff595c88aad636b1991c2eba8123f71867f100f1b86d7ffa1e3382d04fc8e",
  bundleSha256: "4c521a5a1f5d304e47248a83a8e36b1523b7cb0a1c0d1148432f53532ace9572",
  evidenceId: "r3-accuracy-a07-excerpt-20261117-001",
  modelServiceId: "{\"providerId\":\"r3-accuracy-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"r3-accuracy-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-17T09:31:46.056Z",
  validUntil: "2026-11-17T11:31:46.056Z",
  revokedAt: null,
  executionApproval: {
    executionId: "r3-accuracy-a07-001",
    planFingerprint: "431b93ac3bf640fca649dd21d6e883cbd75164cfb0b77508e997f7e3a8033ab0",
    externalDecisionRef: "current-chat: user approved A02-A07 one batch, 0.40 CNY each / 2.40 CNY total / maximum30 / zero paid retries; references remain unconfirmed",
    approvedAt: "2026-11-17T09:36:42.970Z",
    validUntil: "2026-11-17T11:31:46.056Z",
    maxEstimatedCost: 0.4,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a07",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-accuracy-small-20261117\\a07\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "8162774327406822",
    },
  },
}, {
  approvalId: "r3-retest-a03-user-20261118-001",
  reviewedBy: "user explicit batch decision, recorded by execution agent",
  externalDecisionRef: "current-chat: A03/A04/A06 exact saved title/excerpt one retest each with extract-v3, 0.40 CNY each / 1.20 CNY total / 15 calls / zero paid retries",
  approvedAt: "2026-11-18T01:44:06.321Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\r3-extract-retest-20261118\\user-retest-decision.md",
    sha256: "9f5339a999e46ed33b30fef5ca69cf23b608547cc40c789d8be169435e43fae2",
    summary: "User approved only A03 as part of three exact materials for one extract-v3 retest. No website license claimed. DeepSeek flash thinking disabled; one shipping intelligence purpose; 0.40 CNY run and dedicated pool, batch ceilings 1.20 CNY/15 requests, zero paid retries. Human reference answers unconfirmed; no accuracy reporting.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/1202\"] closest .item; normalized .bus_title + complete normalized .bus_desc; title 17 / excerpt 215 chars",
  },
  sourceCatalogId: "CN-P09",
  itemId: "a9b7da57-6774-4d84-9cb4-9ef3a560fd86",
  versionId: "09a8b862-7f47-4768-a8de-4a30cbf48e93",
  contentHash: "115faecad6fed7f8cd6dd7e16c43f378f50b0a3db83e786e895dd0c416ceeb15",
  payloadHash: "061be1e023c36a34ab318a05a35a04d6d881ffb09a5af51069d22fcff2f3493d",
  bundleSha256: "121770d0e3900932e3a5577492afa55fd80c4091bc7755b176a3bc1e749f2106",
  evidenceId: "r3-retest-a03-excerpt-20261118-001",
  modelServiceId: "{\"providerId\":\"r3-accuracy-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"r3-accuracy-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-18T01:44:06.321Z",
  validUntil: "2026-11-18T03:44:06.321Z",
  revokedAt: null,
  executionApproval: {
    executionId: "r3-retest-a03-20261118-001",
    planFingerprint: "c943bfd3b2ce071030905540c57a46a1867011cf4dd6dc93cec6e48f527458f3",
    externalDecisionRef: "current-chat: A03/A04/A06 one exact extract-v3 retest each; all three conforming plans approved; 0.40 CNY each / 1.20 CNY total / maximum 15 requests / zero paid retries",
    approvedAt: "2026-11-18T01:45:22.053Z",
    validUntil: "2026-11-18T03:44:06.321Z",
    maxEstimatedCost: 0.4,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-extract-retest-20261118\\a03",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-extract-retest-20261118\\a03\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "1125899907365520",
    },
  },
}, {
  approvalId: "r3-retest-a04-user-20261118-001",
  reviewedBy: "user explicit batch decision, recorded by execution agent",
  externalDecisionRef: "current-chat: A03/A04/A06 exact saved title/excerpt one retest each with extract-v3, 0.40 CNY each / 1.20 CNY total / 15 calls / zero paid retries",
  approvedAt: "2026-11-18T01:44:06.321Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\r3-extract-retest-20261118\\user-retest-decision.md",
    sha256: "9f5339a999e46ed33b30fef5ca69cf23b608547cc40c789d8be169435e43fae2",
    summary: "User approved only A04 as part of three exact materials for one extract-v3 retest. No website license claimed. DeepSeek flash thinking disabled; one shipping intelligence purpose; 0.40 CNY run and dedicated pool, batch ceilings 1.20 CNY/15 requests, zero paid retries. Human reference answers unconfirmed; no accuracy reporting.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/1203\"] closest .item; normalized .bus_title + complete normalized .bus_desc; title 25 / excerpt 165 chars",
  },
  sourceCatalogId: "CN-P09",
  itemId: "d60fbbae-fa17-40e4-a32f-c2282a754dee",
  versionId: "ac3ce548-48f9-48b7-9235-2c50ef0df469",
  contentHash: "0d0d0d2691a68da4fdf3a4dde7b014b5d9301d200e3f458abf484d586ffdaafb",
  payloadHash: "d8958097697473dc71e4bf396f02d7ab26059bf2e94b9bf0ff3f8b45a3bf3e43",
  bundleSha256: "468ba30d867ee640b109895592b6d5c62942f37525199119164fd23ff5d57913",
  evidenceId: "r3-retest-a04-excerpt-20261118-001",
  modelServiceId: "{\"providerId\":\"r3-accuracy-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"r3-accuracy-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-18T01:44:06.321Z",
  validUntil: "2026-11-18T03:44:06.321Z",
  revokedAt: null,
  executionApproval: {
    executionId: "r3-retest-a04-20261118-001",
    planFingerprint: "e0a94b115ad89d5db4b34ebba0817e63ea84faeafae6b993a1566cf87561cff0",
    externalDecisionRef: "current-chat: A03/A04/A06 one exact extract-v3 retest each; all three conforming plans approved; 0.40 CNY each / 1.20 CNY total / maximum 15 requests / zero paid retries",
    approvedAt: "2026-11-18T01:45:22.053Z",
    validUntil: "2026-11-18T03:44:06.321Z",
    maxEstimatedCost: 0.4,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-extract-retest-20261118\\a04",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-extract-retest-20261118\\a04\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "1125899907365523",
    },
  },
}, {
  approvalId: "r3-retest-a06-user-20261118-001",
  reviewedBy: "user explicit batch decision, recorded by execution agent",
  externalDecisionRef: "current-chat: A03/A04/A06 exact saved title/excerpt one retest each with extract-v3, 0.40 CNY each / 1.20 CNY total / 15 calls / zero paid retries",
  approvedAt: "2026-11-18T01:44:06.321Z",
  originalUseBasis: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\r3-extract-retest-20261118\\user-retest-decision.md",
    sha256: "9f5339a999e46ed33b30fef5ca69cf23b608547cc40c789d8be169435e43fae2",
    summary: "User approved only A06 as part of three exact materials for one extract-v3 retest. No website license claimed. DeepSeek flash thinking disabled; one shipping intelligence purpose; 0.40 CNY run and dedicated pool, batch ceilings 1.20 CNY/15 requests, zero paid retries. Human reference answers unconfirmed; no accuracy reporting.",
  },
  originalMaterial: {
    path: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\docs\\evidence\\r1-5-4-eligibility-2026-10-12\\raw-cn-p09\\ywgg.html",
    sha256: "2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4",
    locator: "unique a[href=\"/ywgg/2652\"] closest .item; normalized .bus_title + complete normalized .bus_desc; title 19 / excerpt 135 chars",
  },
  sourceCatalogId: "CN-P09",
  itemId: "4e49abf3-d02c-4bd6-9bfc-1a94c18382dd",
  versionId: "fafa0e82-88fd-472a-83e8-9c24ab906c5f",
  contentHash: "0521b07c6eb828b59d3fc0e1ec2915f11fa3f995afc51aafe8e356db2dc507e8",
  payloadHash: "90f6e476f363e9105da4e419b3ca70c3a1e35aabfd4d333ec3b3d134e5b89718",
  bundleSha256: "2cf93f4d3d7332a0aa320331edc3d82096c5cd40d7cfe1f18a95ab2097d9a246",
  evidenceId: "r3-retest-a06-excerpt-20261118-001",
  modelServiceId: "{\"providerId\":\"r3-accuracy-deepseek\",\"baseUrl\":\"https://api.deepseek.com\",\"modelId\":\"r3-accuracy-flash\",\"modelName\":\"deepseek-flash\"}",
  purpose: "shipping_intelligence_analysis",
  allowedContentScope: "excerpt",
  validFrom: "2026-11-18T01:44:06.321Z",
  validUntil: "2026-11-18T03:44:06.321Z",
  revokedAt: null,
  executionApproval: {
    executionId: "r3-retest-a06-20261118-001",
    planFingerprint: "a360b3f8bc4530c53ee32c9f9d4a400c14168e839a3c88eaeb416d0e7f2b957f",
    externalDecisionRef: "current-chat: A03/A04/A06 one exact extract-v3 retest each; all three conforming plans approved; 0.40 CNY each / 1.20 CNY total / maximum 15 requests / zero paid retries",
    approvedAt: "2026-11-18T01:45:22.053Z",
    validUntil: "2026-11-18T03:44:06.321Z",
    maxEstimatedCost: 0.4,
    currency: "CNY",
    maximumRequests: 5,
  },
  runtimeBinding: {
    directoryRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-extract-retest-20261118\\a06",
    databaseRealPath: "D:\\try one\\Shipping HOT\\.tmp\\worktrees\\r3-real-ingress-20261117\\.tmp\\explicit-analysis-runs\\r3-extract-retest-20261118\\a06\\analysis.sqlite3",
    databaseIdentity: {
      dev: "215677388",
      ino: "1125899907365526",
    },
  },
}])

export function getApprovedRealAdmission(approvalId: string): ReviewedRealAdmission | null {
  return APPROVED_REAL_ADMISSIONS.find(record => record.approvalId === approvalId) ?? null
}

type ApprovalSource = (approvalId: string) => ReviewedRealAdmission | null
type MaterialRepo = Pick<IntelRepository, "getItem" | "getSource" | "getVersion" | "readVersionBlocks" | "getManualVersionAction">

export interface ReviewedRealEvidenceInput {
  approvalId: string
  bundlePath: string
  bundleSha256: string
  intelRepo: MaterialRepo
  now?: () => Date
  reviewPurpose?: ReviewPurpose
  /** Trusted server-side approval source. HTTP and CLI input cannot populate this. */
  getApproval?: ApprovalSource
}

function nonempty(value: unknown): value is string {
  return typeof value === "string" && Boolean(value.trim())
}

function digest(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value)
}

function canonicalPath(value: unknown): value is string {
  return typeof value === "string" && isAbsolute(value) && normalize(value) === value
}

function validRuntimeBinding(binding: RealRuntimeBinding | undefined): binding is RealRuntimeBinding {
  return Boolean(binding && canonicalPath(binding.directoryRealPath) && canonicalPath(binding.databaseRealPath)
    && dirname(binding.databaseRealPath) === binding.directoryRealPath
    && /^(?:0|[1-9]\d*)$/.test(binding.databaseIdentity?.dev)
    && /^[1-9]\d*$/.test(binding.databaseIdentity?.ino))
}

/** Filesystem metadata only: never opens SQLite, reads a key, claims work or grants permission. */
export async function readRealRuntimeBinding(directory: string, databasePath: string): Promise<RealRuntimeBinding> {
  if (!isAbsolute(directory) || !isAbsolute(databasePath)) throw new Error("real_runtime_identity_unverified")
  const directoryRealPath = normalize(await realpath(directory))
  const databaseRealPath = normalize(await realpath(databasePath))
  const directoryInfo = await stat(directoryRealPath)
  const databaseInfo = await stat(databaseRealPath, { bigint: true })
  if (!directoryInfo.isDirectory() || !databaseInfo.isFile() || dirname(databaseRealPath) !== directoryRealPath
    || databaseInfo.dev < 0n || databaseInfo.ino <= 0n) {
    throw new Error("real_runtime_identity_unverified")
  }
  return { directoryRealPath, databaseRealPath, databaseIdentity: { dev: databaseInfo.dev.toString(), ino: databaseInfo.ino.toString() } }
}

/** Checked before every real plan/execute/policy-only database open, including after owner claim. */
export async function checkReviewedRealRuntime(input: { approvalId: string, directory: string, databasePath: string, getApproval?: ApprovalSource }): Promise<{ ok: true, binding: RealRuntimeBinding } | { ok: false, code: string }> {
  try {
    const record = (input.getApproval ?? getApprovedRealAdmission)(input.approvalId)
    if (!record) return { ok: false, code: "real_evidence_admission_pending" }
    if (!validRuntimeBinding(record.runtimeBinding)) return { ok: false, code: "real_runtime_approval_missing" }
    const binding = await readRealRuntimeBinding(input.directory, input.databasePath)
    if (binding.directoryRealPath !== record.runtimeBinding.directoryRealPath
      || binding.databaseRealPath !== record.runtimeBinding.databaseRealPath
      || binding.databaseIdentity.dev !== record.runtimeBinding.databaseIdentity.dev
      || binding.databaseIdentity.ino !== record.runtimeBinding.databaseIdentity.ino) {
      return { ok: false, code: "real_runtime_approval_mismatch" }
    }
    return { ok: true, binding }
  } catch {
    return { ok: false, code: "real_runtime_identity_unverified" }
  }
}

function validApproval(record: ReviewedRealAdmission, id: string, nowMs: number, purpose: ReviewPurpose = REAL_ANALYSIS_PURPOSE): boolean {
  const approved = parseStrictInstant(record.approvedAt, "approvedAt")
  return record.approvalId === id && nonempty(record.reviewedBy) && nonempty(record.externalDecisionRef)
    && approved.ok && approved.ms <= nowMs
    && validRuntimeBinding(record.runtimeBinding)
    && nonempty(record.originalUseBasis?.path) && digest(record.originalUseBasis?.sha256) && nonempty(record.originalUseBasis?.summary)
    && nonempty(record.originalMaterial?.path) && digest(record.originalMaterial?.sha256) && nonempty(record.originalMaterial?.locator)
    && nonempty(record.sourceCatalogId) && nonempty(record.itemId) && nonempty(record.versionId) && digest(record.contentHash)
    && digest(record.payloadHash) && digest(record.bundleSha256) && nonempty(record.evidenceId) && nonempty(record.modelServiceId)
    && record.purpose === purpose && ["excerpt", "full_text"].includes(record.allowedContentScope)
}

async function pinnedBytes(file: PinnedApprovalFile): Promise<Uint8Array> {
  const bytes = await readFile(file.path)
  if (bytes.length > 2 * 1024 * 1024 || evidenceFileHash(bytes) !== file.sha256) throw new Error("real_evidence_integrity_failed")
  return bytes
}

function expectedEvidence(record: ReviewedRealAdmission): TrustedModelUseEvidence {
  return {
    evidenceId: record.evidenceId,
    itemId: record.itemId,
    versionId: record.versionId,
    contentHash: record.contentHash,
    modelServiceId: record.modelServiceId,
    allowedSteps: record.purpose === MANUAL_IDENTIFY_PURPOSE ? ["extract"] : [...MODEL_USE_VERIFY_STEPS],
    allowedContentScope: record.allowedContentScope,
    validFrom: record.validFrom,
    validUntil: record.validUntil,
    revokedAt: record.revokedAt,
  }
}

/** Verifies external authority + original files + actual material; does not issue/write a license. */
export function createReviewedRealEvidenceAuthorizer(input: ReviewedRealEvidenceInput): AnalyzeStepAuthorizer {
  return async (request) => {
    try {
      // Refuse before reading a package/repo when no external authority exists.
      const record = (input.getApproval ?? getApprovedRealAdmission)(input.approvalId)
      if (!record) return { ok: false, code: "real_evidence_admission_pending" }
      const now = input.now ? input.now() : new Date()
      const purpose = input.reviewPurpose ?? REAL_ANALYSIS_PURPOSE
      if (!Number.isFinite(now.getTime()) || !validApproval(record, input.approvalId, now.getTime(), purpose)) return { ok: false, code: "real_approval_invalid" }
      if (record.itemId !== request.itemId || record.versionId !== request.versionId || record.contentHash !== request.contentHash) return { ok: false, code: "license_mismatch" }
      if (record.modelServiceId !== modelServiceIdFor(request.service)) return { ok: false, code: "service_mismatch" }
      if (!expectedEvidence(record).allowedSteps.includes(request.step)) return { ok: false, code: "purpose_out_of_scope" }
      if (input.bundleSha256 !== record.bundleSha256) return { ok: false, code: "real_evidence_integrity_failed" }
      await pinnedBytes(record.originalUseBasis)
      await pinnedBytes(record.originalMaterial)
      const bytes = await pinnedBytes({ path: input.bundlePath, sha256: record.bundleSha256 })
      const raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as { schema?: unknown, records?: unknown[] }
      if (raw.schema !== EVIDENCE_BUNDLE_SCHEMA || !Array.isArray(raw.records) || raw.records.length !== 1) return { ok: false, code: "real_evidence_invalid" }
      const shaped = validateTrustedEvidenceShape(raw.records[0])
      const evidence = expectedEvidence(record)
      if (!shaped.ok || contractHash(shaped.evidence) !== contractHash(evidence)) return { ok: false, code: "real_evidence_invalid" }
      const read = await readIntelMaterial(input.intelRepo, request.itemId, request.versionId)
      if (!read.ok) return { ok: false, code: `material_${read.code}` }
      const material = read.material
      if (material.source.catalogId !== record.sourceCatalogId || material.source.catalogId === "FIXTURE-NEWS") return { ok: false, code: "real_material_source_mismatch" }
      if (material.version.contentHash !== record.contentHash) return { ok: false, code: "license_mismatch" }
      const allowedScope = narrowContentScope(material.contentScope, record.allowedContentScope)
      const manual = await input.intelRepo.getManualVersionAction(material.source.id, material.itemId, material.version.id)
      const verified = await tryVerifyExactVersionEvidence({
        itemId: request.itemId,
        versionId: request.versionId,
        contentHash: request.contentHash,
        modelServiceId: record.modelServiceId,
        step: request.step,
        evidenceId: record.evidenceId,
        requestedContentScope: allowedScope,
        clipAudit: readClipAudit(manual),
        evidenceSource: { getById: id => id === record.evidenceId ? evidence : null },
        materialSource: {
          getExact: async (ref) => {
            const current = await readIntelMaterial(input.intelRepo, ref.itemId, ref.versionId)
            if (!current.ok) return null
            return {
              itemId: current.material.itemId,
              versionId: current.material.version.id,
              contentHash: current.material.version.contentHash,
              readableScope: current.material.contentScope === "full_text" ? "full" as const : current.material.contentScope === "excerpt" ? "excerpt_only" as const : "disallowed" as const,
            }
          },
        },
        now: () => now,
      })
      if (!verified.ok) return { ok: false, code: verified.code }
      if (contractHash(scopedMaterialPayload(material, allowedScope)) !== record.payloadHash) return { ok: false, code: "real_payload_mismatch" }
      // The later spend approval binds this plan; it must not recursively change that plan's rights fingerprint.
      return { ok: true, allowedScope, evidenceFingerprint: contractHash({ externalApproval: { ...record, executionApproval: null }, evidenceRef: verified.evidenceRef }) }
    } catch {
      return { ok: false, code: "real_evidence_integrity_failed" }
    }
  }
}

/** This is a separate spend/transmission decision; valid material rights alone cannot execute. */
export function checkReviewedRealExecution(input: { approvalId: string, executionId: string, plan: ExplicitAnalysisPlan, now?: () => Date, getApproval?: ApprovalSource }): { ok: true } | { ok: false, code: string } {
  try {
    const record = (input.getApproval ?? getApprovedRealAdmission)(input.approvalId)
    if (!record) return { ok: false, code: "real_evidence_admission_pending" }
    const permission = record.executionApproval
    if (!permission) return { ok: false, code: "real_execution_approval_missing" }
    const now = input.now ? input.now() : new Date()
    const approved = parseStrictInstant(permission.approvedAt, "executionApprovedAt")
    const until = parseStrictInstant(permission.validUntil, "executionValidUntil")
    if (!Number.isFinite(now.getTime()) || !validApproval(record, input.approvalId, now.getTime())
      || !approved.ok || !until.ok || approved.ms > now.getTime() || until.ms <= now.getTime() || !nonempty(permission.externalDecisionRef)
      || permission.maximumRequests !== 5 || permission.executionId !== input.executionId || permission.planFingerprint !== input.plan.fingerprint
      || permission.currency !== input.plan.currency || !Number.isFinite(permission.maxEstimatedCost) || permission.maxEstimatedCost <= 0
      || input.plan.limits.maxEstimatedCost > permission.maxEstimatedCost || input.plan.worstCaseCost > permission.maxEstimatedCost
      || record.itemId !== input.plan.itemId || record.versionId !== input.plan.versionId || record.contentHash !== input.plan.contentHash) {
      return { ok: false, code: "real_execution_approval_mismatch" }
    }
    return { ok: true }
  } catch {
    return { ok: false, code: "real_execution_approval_invalid" }
  }
}
