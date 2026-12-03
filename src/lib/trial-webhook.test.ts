import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  TRIAL_WEBHOOK_EVENT,
  TRIAL_WEBHOOK_SECRET_ENV,
  TRIAL_WEBHOOK_SIGNATURE_HEADER,
  TRIAL_WEBHOOK_URL_ENV,
  buildTrialWebhookPayload,
  scheduleTrialLeadWebhook,
  sendTrialLeadWebhook,
  signTrialWebhookBody,
  type TrialWebhookInput,
} from './trial-webhook.ts'

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

const sample: TrialWebhookInput = {
  name: 'Aroha Ngata',
  email: 'aroha@example.co.nz',
  phone: '021 555 0188',
  company: 'Ngata Build',
  message: 'Need variations',
  plan: 'Essential',
  source: 'https://builderbase.co.nz/#pricing',
  teamSize: '4',
  utm: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'trial' },
  timestamp: '2026-12-03T05:21:00.000Z',
}

describe('trial webhook payload', () => {
  it('includes the trial fields the form already collected', () => {
    const payload = buildTrialWebhookPayload(sample, new Date('2020-01-01T00:00:00.000Z'))
    assert.deepEqual(payload, {
      event: 'builderbase.trial_requested',
      type: 'trial',
      timestamp: '2026-12-03T05:21:00.000Z',
      name: 'Aroha Ngata',
      email: 'aroha@example.co.nz',
      phone: '021 555 0188',
      company: 'Ngata Build',
      message: 'Need variations',
      plan: 'Essential',
      source: 'https://builderbase.co.nz/#pricing',
      teamSize: '4',
      utm: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'trial' },
    })
    assert.equal(payload.event, TRIAL_WEBHOOK_EVENT)
  })

  it('keeps empty fields and a null campaign when that is what was submitted', () => {
    const payload = buildTrialWebhookPayload({
      name: 'Aroha Ngata',
      email: 'aroha@example.co.nz',
      phone: '',
      company: '',
      message: '',
      plan: 'Essential',
      source: '',
      teamSize: '',
      utm: null,
    }, new Date('2026-12-03T05:21:00.000Z'))
    assert.equal(payload.phone, '')
    assert.equal(payload.utm, null)
    assert.equal(payload.timestamp, '2026-12-03T05:21:00.000Z')
    assert.equal(payload.type, 'trial')
  })

  it('signs the raw body with HMAC-SHA256 and does not echo the secret', () => {
    const body = '{"event":"builderbase.trial_requested"}'
    const secret = 'trial-signing-secret'
    const signature = signTrialWebhookBody(body, secret)
    const expected = createHmac('sha256', secret).update(body, 'utf8').digest('hex')
    assert.equal(signature, `sha256=${expected}`)
    assert.equal(signature.includes(secret), false)
  })
})

describe('trial webhook delivery', () => {
  it('does nothing when the URL is unset and never throws', async () => {
    let called = false
    await sendTrialLeadWebhook(sample, {
      env: { [TRIAL_WEBHOOK_SECRET_ENV]: 'present-but-unused' },
      fetchImpl: async () => {
        called = true
        return { ok: true, status: 200 }
      },
    })
    assert.equal(called, false)
  })

  it('posts the JSON body with bearer auth and a GitHub-style signature', async () => {
    const secret = 'super-secret-value'
    let captured: { url: string; init: RequestInit } | undefined
    await sendTrialLeadWebhook(sample, {
      env: {
        [TRIAL_WEBHOOK_URL_ENV]: 'https://api2.cursor.sh/automations/webhook/098bda08-fac6-5aa4-8cf1-638161021f52',
        [TRIAL_WEBHOOK_SECRET_ENV]: `  Bearer ${secret}  `,
      },
      fetchImpl: async (url, init) => {
        captured = { url, init }
        return { ok: true, status: 200 }
      },
    })

    assert.ok(captured)
    assert.equal(captured.url, 'https://api2.cursor.sh/automations/webhook/098bda08-fac6-5aa4-8cf1-638161021f52')
    assert.equal(captured.init.method, 'POST')
    assert.equal(captured.init.redirect, 'error')
    const headers = captured.init.headers as Record<string, string>
    assert.equal(headers['Content-Type'], 'application/json')
    assert.equal(headers.Authorization, `Bearer ${secret}`)
    const signature = headers[TRIAL_WEBHOOK_SIGNATURE_HEADER]
    assert.equal(signature, signTrialWebhookBody(String(captured.init.body), secret))
    assert.equal(signature.includes(secret), false)
    assert.equal(headers['X-Webhook-Signature'], undefined)
    assert.equal(headers.Authorization.includes('Bearer Bearer'), false)
    const payload = JSON.parse(String(captured.init.body))
    assert.equal(payload.event, TRIAL_WEBHOOK_EVENT)
    assert.equal(payload.type, 'trial')
    assert.equal(payload.email, sample.email)
    assert.equal(payload.teamSize, '4')
    assert.deepEqual(payload.utm, sample.utm)
  })

  it('accepts a full Authorization header pasted into the secret', async () => {
    const secret = 'crsr_webhook_key'
    let authorization = ''
    await sendTrialLeadWebhook(sample, {
      env: {
        [TRIAL_WEBHOOK_URL_ENV]: 'https://automation.example/hooks/trial',
        [TRIAL_WEBHOOK_SECRET_ENV]: `Authorization: Bearer ${secret}`,
      },
      fetchImpl: async (_url, init) => {
        authorization = (init.headers as Record<string, string>).Authorization
        return { ok: true, status: 200 }
      },
    })
    assert.equal(authorization, `Bearer ${secret}`)
  })

  it('omits auth headers when the secret is blank', async () => {
    let headers: Record<string, string> = {}
    await sendTrialLeadWebhook(sample, {
      env: {
        [TRIAL_WEBHOOK_URL_ENV]: 'https://automation.example/hooks/trial',
        [TRIAL_WEBHOOK_SECRET_ENV]: '   ',
      },
      fetchImpl: async (_url, init) => {
        headers = init.headers as Record<string, string>
        return { ok: true, status: 200 }
      },
    })
    assert.equal(headers.Authorization, undefined)
    assert.equal(headers[TRIAL_WEBHOOK_SIGNATURE_HEADER], undefined)
  })

  it('logs a non-success status without the secret, contact details, or URL', async () => {
    const secret = 'super-secret-value'
    const logs: Array<{ message: string; meta?: Record<string, unknown> }> = []
    await sendTrialLeadWebhook(sample, {
      env: {
        [TRIAL_WEBHOOK_URL_ENV]: 'https://automation.example/hooks/trial?token=sekret',
        [TRIAL_WEBHOOK_SECRET_ENV]: secret,
      },
      log: (message, meta) => logs.push({ message, meta }),
      fetchImpl: async () => ({ ok: false, status: 401 }),
    })
    const logged = JSON.stringify(logs)
    assert.equal(logs[0].meta?.status, 401)
    assert.equal(logged.includes(secret), false)
    assert.equal(logged.includes(sample.email), false)
    assert.equal(logged.includes(sample.phone), false)
    assert.equal(logged.includes('automation.example'), false)
    assert.equal(logged.includes('sekret'), false)
    assert.equal(logged.includes('Ngata'), false)
  })

  it('times out and swallows network errors without logging the endpoint or the lead', async () => {
    const logs: Array<{ message: string; meta?: Record<string, unknown> }> = []
    const started = Date.now()
    await assert.doesNotReject(() => sendTrialLeadWebhook(sample, {
      env: {
        [TRIAL_WEBHOOK_URL_ENV]: 'https://automation.example/hook?token=sekret',
        [TRIAL_WEBHOOK_SECRET_ENV]: 'super-secret-value',
      },
      timeoutMs: 20,
      log: (message, meta) => logs.push({ message, meta }),
      fetchImpl: (_url, init) => new Promise((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => {
          const error = new Error('The user aborted a request to https://automation.example/hook?token=sekret for aroha@example.co.nz')
          error.name = 'AbortError'
          reject(error)
        })
      }),
    }))
    assert.ok(Date.now() - started < 500)
    assert.equal(logs[0].message, 'Trial webhook timed out')
    assert.equal(logs[0].meta?.reason, 'timeout')
    assert.equal(JSON.stringify(logs).includes('sekret'), false)
    assert.equal(JSON.stringify(logs).includes(sample.email), false)
    assert.equal(JSON.stringify(logs).includes('super-secret-value'), false)

    logs.length = 0
    await sendTrialLeadWebhook(sample, {
      env: { [TRIAL_WEBHOOK_URL_ENV]: 'ftp://files.example/lead' },
      fetchImpl: async () => {
        throw new Error('should not be called')
      },
      log: (message, meta) => logs.push({ message, meta }),
    })
    assert.match(logs[0].message, /not an http/)
    assert.equal(JSON.stringify(logs).includes('files.example'), false)

    await assert.doesNotReject(() => sendTrialLeadWebhook(sample, {
      env: { [TRIAL_WEBHOOK_URL_ENV]: 'https://automation.example/hook' },
      fetchImpl: async () => {
        throw new Error(`connect ECONNREFUSED ${sample.email}`)
      },
      log: (message, meta) => logs.push({ message, meta }),
    }))
    assert.equal(logs[logs.length - 1]?.meta?.reason, 'request_failed')
    assert.equal(JSON.stringify(logs).includes(sample.email), false)
  })
})

describe('trial webhook scheduling', () => {
  it('returns the in-flight ping to the scheduler and does not wait for it', async () => {
    let finished = false
    let observed: Promise<void> | void
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const started = Date.now()
    const returned = scheduleTrialLeadWebhook(sample, {
      after(task) {
        observed = task()
      },
      send: () => gate.then(() => {
        finished = true
      }),
    })
    assert.equal(returned, undefined)
    assert.equal(finished, false)
    assert.ok(Date.now() - started < 100)
    assert.ok(observed instanceof Promise)
    let settled = false
    void Promise.resolve(observed).then(() => {
      settled = true
    })
    await Promise.resolve()
    assert.equal(settled, false)
    release()
    await observed
    assert.equal(finished, true)
  })

  it('does not wait when scheduling itself throws', () => {
    let startedSend = false
    let finished = false
    const started = Date.now()
    const logs: string[] = []
    const returned = scheduleTrialLeadWebhook(sample, {
      after() {
        throw new Error('after was called outside a request scope for aroha@example.co.nz')
      },
      log: (message) => logs.push(message),
      send: () => {
        startedSend = true
        return new Promise((resolve) => {
          setTimeout(() => {
            finished = true
            resolve()
          }, 150)
        })
      },
    })
    assert.equal(returned, undefined)
    assert.equal(startedSend, true)
    assert.equal(finished, false)
    assert.ok(Date.now() - started < 100)
    assert.equal(JSON.stringify(logs).includes(sample.email), false)
    assert.match(logs[0], /Could not schedule/)
  })

  it('keeps a rejected ping off the response path', async () => {
    let task: (() => Promise<void>) | undefined
    const logs: string[] = []
    scheduleTrialLeadWebhook(sample, {
      after(fn) {
        task = fn as () => Promise<void>
      },
      log: (message) => logs.push(message),
      send: async () => {
        throw new Error(`boom ${sample.email} super-secret-value`)
      },
    })
    await assert.doesNotReject(() => task!())
    assert.equal(JSON.stringify(logs).includes(sample.email), false)
    assert.equal(JSON.stringify(logs).includes('super-secret-value'), false)
  })

  it('scheduled work does nothing when the URL is unset', async () => {
    let called = false
    let task: (() => Promise<void>) | undefined
    scheduleTrialLeadWebhook(sample, {
      env: {},
      after(fn) {
        task = fn as () => Promise<void>
      },
      fetchImpl: async () => {
        called = true
        return { ok: true, status: 200 }
      },
    })
    assert.ok(task)
    await task!()
    assert.equal(called, false)
  })
})

describe('trial webhook wiring', () => {
  const trialRoute = readFileSync(join(projectRoot, 'src/app/api/trial/route.ts'), 'utf8')
  const demoRoute = readFileSync(join(projectRoot, 'src/app/api/demo/route.ts'), 'utf8')
  const leads = readFileSync(join(projectRoot, 'src/lib/leads.ts'), 'utf8')

  it('schedules the ping from the trial route without waiting for it', () => {
    assert.match(trialRoute, /scheduleTrialLeadWebhook\(lead, \{ after \}\)/)
    assert.doesNotMatch(trialRoute, /await\s+scheduleTrialLeadWebhook/)
    assert.doesNotMatch(trialRoute, /await\s+sendTrialLeadWebhook/)
    assert.match(trialRoute, /deliverLead\(/)
    assert.match(trialRoute, /office@builderbase\.co\.nz/)
    assert.match(trialRoute, /New Trial Request - BUILDER BASE/)
  })

  it('does not ping from demo requests or the shared lead delivery helper', () => {
    assert.doesNotMatch(demoRoute, /trial-webhook|scheduleTrialLeadWebhook|BUILDERBASE_TRIAL_WEBHOOK/)
    assert.match(demoRoute, /deliverLead\(/)
    assert.match(demoRoute, /office@builderbase\.co\.nz/)
    assert.doesNotMatch(leads, /trial-webhook|BUILDERBASE_TRIAL_WEBHOOK|sendTrialLeadWebhook/)
  })
})
