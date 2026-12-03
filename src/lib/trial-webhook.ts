import { createHmac } from 'node:crypto'

/**
 * Notify an external automation that a BuilderBase trial was requested.
 *
 * No-ops when BUILDERBASE_TRIAL_WEBHOOK_URL is unset. The intended URL is
 * https://api2.cursor.sh/automations/webhook/098bda08-fac6-5aa4-8cf1-638161021f52
 * Authenticate with BUILDERBASE_TRIAL_WEBHOOK_SECRET as
 * `Authorization: Bearer <secret>`. The same secret also signs the raw body
 * as a GitHub-style `X-Hub-Signature-256` header (`sha256=` plus hex HMAC).
 * Failures, timeouts, and a missing URL are logged without contact details,
 * the webhook URL, or the secret, and this function never throws.
 */
export const TRIAL_WEBHOOK_EVENT = 'builderbase.trial_requested'
export const TRIAL_WEBHOOK_TIMEOUT_MS = 4000
export const TRIAL_WEBHOOK_SIGNATURE_HEADER = 'X-Hub-Signature-256'
export const TRIAL_WEBHOOK_URL_ENV = 'BUILDERBASE_TRIAL_WEBHOOK_URL'
export const TRIAL_WEBHOOK_SECRET_ENV = 'BUILDERBASE_TRIAL_WEBHOOK_SECRET'

export type TrialWebhookInput = {
  name: string
  email: string
  phone: string
  company: string
  message: string
  plan: string
  source: string
  teamSize: string
  utm: Record<string, string> | null
  timestamp?: string
}

export type TrialWebhookPayload = {
  event: typeof TRIAL_WEBHOOK_EVENT
  type: 'trial'
  timestamp: string
  name: string
  email: string
  phone: string
  company: string
  message: string
  plan: string
  source: string
  teamSize: string
  utm: Record<string, string> | null
}

type WebhookResponse = { ok: boolean; status: number }

export type TrialWebhookDeps = {
  fetchImpl?: (url: string, init: RequestInit) => Promise<WebhookResponse>
  env?: Record<string, string | undefined>
  timeoutMs?: number
  now?: () => Date
  log?: (message: string, meta?: Record<string, unknown>) => void
}

export type TrialWebhookScheduleDeps = TrialWebhookDeps & {
  after?: (task: () => void | Promise<void>) => void
  send?: (input: TrialWebhookInput) => Promise<void>
}

export function buildTrialWebhookPayload(input: TrialWebhookInput, now = new Date()): TrialWebhookPayload {
  return {
    event: TRIAL_WEBHOOK_EVENT,
    type: 'trial',
    timestamp: input.timestamp || now.toISOString(),
    name: input.name,
    email: input.email,
    phone: input.phone,
    company: input.company,
    message: input.message,
    plan: input.plan,
    source: input.source,
    teamSize: input.teamSize,
    utm: input.utm,
  }
}

export function signTrialWebhookBody(body: string, secret: string): string {
  const digest = createHmac('sha256', secret).update(body, 'utf8').digest('hex')
  return `sha256=${digest}`
}

function normalizeSecret(value: string | undefined): string {
  if (!value) return ''
  let secret = value.trim()
  if (/^authorization:/i.test(secret)) {
    secret = secret.replace(/^authorization:\s*/i, '').trim()
  }
  if (/^bearer\s+/i.test(secret)) {
    secret = secret.replace(/^bearer\s+/i, '').trim()
  }
  return secret
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function defaultLog(message: string, meta?: Record<string, unknown>) {
  const suffix = meta ? ` ${JSON.stringify(meta)}` : ''
  console.error(`[trial-webhook] ${message}${suffix}`)
}

export async function sendTrialLeadWebhook(input: TrialWebhookInput, deps: TrialWebhookDeps = {}): Promise<void> {
  const env = deps.env ?? process.env
  const log = deps.log ?? defaultLog
  const meta = { event: TRIAL_WEBHOOK_EVENT, type: 'trial' as const }
  try {
    const url = env[TRIAL_WEBHOOK_URL_ENV]?.trim() ?? ''
    if (!url) return

    if (!isHttpUrl(url)) {
      log('Trial webhook URL was ignored because it is not an http(s) URL', meta)
      return
    }

    const payload = buildTrialWebhookPayload(input, deps.now?.() ?? new Date())
    const body = JSON.stringify(payload)
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'BuilderBase-TrialWebhook',
    }
    const secret = normalizeSecret(env[TRIAL_WEBHOOK_SECRET_ENV])
    if (secret) {
      headers.Authorization = `Bearer ${secret}`
      headers[TRIAL_WEBHOOK_SIGNATURE_HEADER] = signTrialWebhookBody(body, secret)
    }

    const fetchImpl = deps.fetchImpl ?? fetch
    const timeoutMs = deps.timeoutMs ?? TRIAL_WEBHOOK_TIMEOUT_MS
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetchImpl(url, {
        method: 'POST',
        headers,
        body,
        redirect: 'error',
        signal: controller.signal,
      })
      if (!response.ok) {
        log('Trial webhook returned a non-success status', { ...meta, status: response.status })
      }
    } catch (error) {
      const name = error instanceof Error ? error.name : ''
      const timedOut = name === 'AbortError' || name === 'TimeoutError' || controller.signal.aborted
      log(timedOut ? 'Trial webhook timed out' : 'Trial webhook request failed', {
        ...meta,
        reason: timedOut ? 'timeout' : 'request_failed',
      })
    } finally {
      clearTimeout(timer)
    }
  } catch {
    log('Trial webhook request failed', { ...meta, reason: 'request_failed' })
  }
}

/**
 * Run the trial ping after the HTTP response. `after` must be Next.js `after`,
 * called synchronously inside the trial request, so the POST is kept alive
 * without holding the visitor's response. Scheduling failures start the ping
 * without waiting for it. The send itself never rejects.
 */
export function scheduleTrialLeadWebhook(input: TrialWebhookInput, deps: TrialWebhookScheduleDeps = {}): void {
  const send = deps.send ?? ((value: TrialWebhookInput) => sendTrialLeadWebhook(value, deps))
  const log = deps.log ?? defaultLog
  const run = () => {
    try {
      return Promise.resolve(send(input)).catch(() => {
        log('Trial webhook failed', { event: TRIAL_WEBHOOK_EVENT, type: 'trial' })
      })
    } catch {
      log('Trial webhook failed', { event: TRIAL_WEBHOOK_EVENT, type: 'trial' })
      return Promise.resolve()
    }
  }

  if (!deps.after) {
    log('Could not schedule trial webhook', { event: TRIAL_WEBHOOK_EVENT, type: 'trial' })
    void run()
    return
  }

  try {
    deps.after(() => run())
  } catch {
    log('Could not schedule trial webhook', { event: TRIAL_WEBHOOK_EVENT, type: 'trial' })
    void run()
  }
}
