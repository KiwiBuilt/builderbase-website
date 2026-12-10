import { timingSafeEqual } from 'node:crypto'
import type { BlogFaq } from './blog.ts'

export type BlogStatus = 'draft' | 'published'

export type BlogStatusIntent =
  | { ok: false; error: string }
  | { ok: true; specified: false; wantsPublished: false }
  | { ok: true; specified: true; wantsPublished: boolean }

export type DraftKeyDecision =
  | { ok: true }
  | { ok: false; status: number; error: string; code: string }

type HeaderReader = { get(name: string): string | null }

const STATUS_MISMATCH = 'status and published do not match.'
const INVALID_STATUS = 'status must be "draft" or "published".'

function asRecord(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  return body as Record<string, unknown>
}

function normalizeStatus(value: unknown): BlogStatus | 'invalid' | 'absent' {
  if (value == null) return 'absent'
  if (typeof value !== 'string') return 'invalid'
  const normalized = value.trim().toLowerCase()
  if (!normalized) return 'absent'
  if (normalized === 'draft' || normalized === 'published') return normalized
  return 'invalid'
}

export function readBlogStatusIntent(body: unknown): BlogStatusIntent {
  const record = asRecord(body)
  if (!record) return { ok: true, specified: false, wantsPublished: false }

  const status = normalizeStatus(record.status)
  if (status === 'invalid') return { ok: false, error: INVALID_STATUS }

  const hasPublished = Object.prototype.hasOwnProperty.call(record, 'published')
  const published = record.published
  if (hasPublished && published != null && typeof published !== 'boolean') {
    return { ok: false, error: 'published must be true or false.' }
  }

  const wantsFromStatus = status === 'published'
  const wantsFromFlag = published === true
  if (status === 'published' && published === false) return { ok: false, error: STATUS_MISMATCH }
  if (status === 'draft' && published === true) return { ok: false, error: STATUS_MISMATCH }

  if (status === 'absent' && !hasPublished) {
    return { ok: true, specified: false, wantsPublished: false }
  }
  return { ok: true, specified: true, wantsPublished: wantsFromStatus || wantsFromFlag }
}

/**
 * Draft-key writes may only create or update drafts.
 * An explicit publish attempt is rejected. Omitted status is forced to draft by the caller.
 * A published post is never modified, unpublished, or deleted through this path.
 */
export function draftKeyDecision(args: {
  body: unknown
  existingPublished: boolean
  publishingFlag?: boolean
}): DraftKeyDecision {
  if (args.existingPublished) {
    return {
      ok: false,
      status: 403,
      error: 'Draft API keys cannot modify a published post.',
      code: 'draft_key_published_locked',
    }
  }
  if (args.publishingFlag) {
    return {
      ok: false,
      status: 403,
      error: 'Draft API keys cannot publish posts.',
      code: 'draft_key_cannot_publish',
    }
  }
  const intent = readBlogStatusIntent(args.body)
  if (intent.ok === false) return { ok: false, status: 400, error: intent.error, code: 'invalid_status' }
  if (intent.wantsPublished) {
    return {
      ok: false,
      status: 403,
      error: 'Draft API keys cannot publish posts.',
      code: 'draft_key_cannot_publish',
    }
  }
  return { ok: true }
}

export function adminPublishingDecision(
  body: unknown,
  whenOmitted: boolean
): { ok: true; publishing: boolean } | { ok: false; error: string } {
  const intent = readBlogStatusIntent(body)
  if (intent.ok === false) return { ok: false, error: intent.error }
  if (!intent.specified) return { ok: true, publishing: whenOmitted }
  return { ok: true, publishing: intent.wantsPublished }
}

export function deletionAllowed(actor: 'admin' | 'draft' | 'anonymous'):
  | { ok: true }
  | { ok: false; status: number; error: string; code?: string } {
  if (actor === 'draft') {
    return {
      ok: false,
      status: 403,
      error: 'Draft API keys cannot delete posts.',
      code: 'draft_key_cannot_delete',
    }
  }
  if (actor === 'admin') return { ok: true }
  return { ok: false, status: 401, error: 'Sign in to manage posts.' }
}

export function withBlogStatus<T extends { published: boolean }>(post: T): T & { status: BlogStatus } {
  return { ...post, status: post.published ? 'published' : 'draft' }
}

type MergeSource = {
  title: string
  slug: string
  excerpt: string
  content: string
  metaDescription: string
  keywords: string
  category: string
  author: string
  publishDate: string | null
  featuredImage: string
  featuredImageAlt: string
  faqs: BlogFaq[]
  showToc?: boolean
}

export function mergeBlogWriteBody(existing: MergeSource, patch: unknown): Record<string, unknown> {
  const record = asRecord(patch) || {}
  const pick = (key: string, fallback: unknown) =>
    Object.prototype.hasOwnProperty.call(record, key) && record[key] !== undefined ? record[key] : fallback
  const merged: Record<string, unknown> = {
    title: pick('title', existing.title),
    slug: pick('slug', existing.slug),
    excerpt: pick('excerpt', existing.excerpt),
    content: pick('content', existing.content),
    metaDescription: pick('metaDescription', existing.metaDescription),
    keywords: pick('keywords', existing.keywords),
    category: pick('category', existing.category),
    author: pick('author', existing.author),
    publishDate: pick('publishDate', existing.publishDate),
    featuredImage: pick('featuredImage', existing.featuredImage),
    featuredImageAlt: pick('featuredImageAlt', existing.featuredImageAlt),
    faqs: pick('faqs', existing.faqs),
    showToc: pick('showToc', existing.showToc !== false),
  }
  if (Object.prototype.hasOwnProperty.call(record, 'published')) merged.published = record.published
  if (Object.prototype.hasOwnProperty.call(record, 'status')) merged.status = record.status
  return merged
}

export function secretsMatch(presented: string, expected: string): boolean {
  const left = Buffer.from(presented)
  const right = Buffer.from(expected)
  if (left.length === 0 || right.length === 0) return false
  if (left.length !== right.length) {
    timingSafeEqual(right, right)
    return false
  }
  return timingSafeEqual(left, right)
}

export function presentedDraftKey(
  headers: HeaderReader,
  expected = process.env.BLOG_DRAFT_API_KEY
): { present: false } | { present: true; valid: boolean } {
  const tokens: string[] = []
  const authorization = headers.get('authorization')
  if (authorization && authorization.trim()) {
    const match = /^Bearer\s+(\S.*)$/i.exec(authorization.trim())
    if (!match) return { present: true, valid: false }
    tokens.push(match[1].trim())
  }
  const apiKey = headers.get('x-api-key')
  if (apiKey !== null && apiKey.trim()) tokens.push(apiKey.trim())
  else if (apiKey !== null && !apiKey.trim() && tokens.length === 0) return { present: true, valid: false }
  if (tokens.length === 0) return { present: false }
  const secret = (expected || '').trim()
  if (!secret) return { present: true, valid: false }
  return { present: true, valid: tokens.every((token) => secretsMatch(token, secret)) }
}

export function parseAdminAllowedEmails(raw: string | undefined | null): string[] {
  if (!raw) return []
  const seen = new Set<string>()
  for (const part of raw.split(',')) {
    const email = part.trim().toLowerCase()
    if (email) seen.add(email)
  }
  return [...seen]
}

export function isAllowedAdminEmail(
  email: string | null | undefined,
  raw = process.env.ADMIN_ALLOWED_EMAILS
): boolean {
  if (!email || !email.trim()) return false
  return parseAdminAllowedEmails(raw).includes(email.trim().toLowerCase())
}

export function adminSignInBlock(
  email: string | null | undefined,
  raw = process.env.ADMIN_ALLOWED_EMAILS
): string | null {
  const allowed = parseAdminAllowedEmails(raw)
  if (allowed.length === 0) return 'Admin sign-in is not configured.'
  if (!isAllowedAdminEmail(email, raw)) return 'This account is not allowed to access admin.'
  return null
}
