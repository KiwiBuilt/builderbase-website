export const HONEYPOT_FIELD = 'bb_hp'
export const LEAD_RATE_LIMIT = 5
export const LEAD_RATE_WINDOW_MS = 15 * 60 * 1000

type HeaderSource = { get(name: string): string | null }

export function isHoneypotTripped(body: Record<string, unknown>, field = HONEYPOT_FIELD): boolean {
  const value = body[field]
  if (typeof value === 'string') return value.trim().length > 0
  return value != null && value !== false
}

export function clientIpFromHeaders(headers: HeaderSource): string {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first.slice(0, 80)
  }
  const real = headers.get('x-real-ip')?.trim()
  if (real) return real.slice(0, 80)
  return 'unknown'
}

export type RateLimitDecision = { allowed: boolean; retryAfterSeconds: number }

export function createIpRateLimiter(options: { limit: number; windowMs: number; now?: () => number }) {
  const buckets = new Map<string, number[]>()
  const now = options.now ?? (() => Date.now())

  return {
    check(key: string): RateLimitDecision {
      const current = now()
      const fresh = (buckets.get(key) ?? []).filter((ts) => current - ts < options.windowMs)
      if (fresh.length >= options.limit) {
        const oldest = fresh[0] ?? current
        buckets.set(key, fresh)
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((options.windowMs - (current - oldest)) / 1000)),
        }
      }
      fresh.push(current)
      buckets.set(key, fresh)
      return { allowed: true, retryAfterSeconds: 0 }
    },
  }
}

export const trialFormLimiter = createIpRateLimiter({
  limit: LEAD_RATE_LIMIT,
  windowMs: LEAD_RATE_WINDOW_MS,
})

export const demoFormLimiter = createIpRateLimiter({
  limit: LEAD_RATE_LIMIT,
  windowMs: LEAD_RATE_WINDOW_MS,
})
