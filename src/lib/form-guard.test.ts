import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  HONEYPOT_FIELD,
  LEAD_RATE_LIMIT,
  LEAD_RATE_WINDOW_MS,
  clientIpFromHeaders,
  createIpRateLimiter,
  isHoneypotTripped,
} from './form-guard.ts'

describe('lead form guard', () => {
  it('treats a filled honeypot as a bot and ignores an empty one', () => {
    assert.equal(isHoneypotTripped({}), false)
    assert.equal(isHoneypotTripped({ [HONEYPOT_FIELD]: '' }), false)
    assert.equal(isHoneypotTripped({ [HONEYPOT_FIELD]: '   ' }), false)
    assert.equal(isHoneypotTripped({ [HONEYPOT_FIELD]: 'https://spam.example' }), true)
    assert.equal(isHoneypotTripped({ [HONEYPOT_FIELD]: ['https://spam.example'] }), true)
  })

  it('reads the client IP from the first forwarded address', () => {
    assert.equal(
      clientIpFromHeaders(new Headers({ 'x-forwarded-for': ' 203.0.113.5, 10.0.0.1 ' })),
      '203.0.113.5'
    )
    assert.equal(clientIpFromHeaders(new Headers({ 'x-real-ip': '198.51.100.8' })), '198.51.100.8')
    assert.equal(clientIpFromHeaders(new Headers()), 'unknown')
  })

  it('allows five requests per 15 minutes per IP and then blocks', () => {
    let now = 1_000_000
    const limiter = createIpRateLimiter({
      limit: LEAD_RATE_LIMIT,
      windowMs: LEAD_RATE_WINDOW_MS,
      now: () => now,
    })
    for (let i = 0; i < LEAD_RATE_LIMIT; i += 1) {
      assert.equal(limiter.check('203.0.113.5').allowed, true)
    }
    const blocked = limiter.check('203.0.113.5')
    assert.equal(blocked.allowed, false)
    assert.ok(blocked.retryAfterSeconds > 0)
    assert.ok(blocked.retryAfterSeconds <= 15 * 60)
    assert.equal(limiter.check('198.51.100.8').allowed, true)
    now += LEAD_RATE_WINDOW_MS
    assert.equal(limiter.check('203.0.113.5').allowed, true)
  })
})
