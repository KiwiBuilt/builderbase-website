import { after, NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { clientIpFromHeaders, isHoneypotTripped, trialFormLimiter } from '@/lib/form-guard'
import { deliverLead, escapeHtml, stringField, utmField, type WebsiteLead } from '@/lib/leads'
import { trialPlan } from '@/lib/pricing'
import { scheduleTrialLeadWebhook } from '@/lib/trial-webhook'

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>
  try {
    const parsed = await request.json()
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }
    body = parsed as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  if (isHoneypotTripped(body)) {
    return NextResponse.json({ success: true }, { status: 200 })
  }

  const limit = trialFormLimiter.check(clientIpFromHeaders(request.headers))
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(limit.retryAfterSeconds),
          'Cache-Control': 'no-store',
        },
      }
    )
  }

  const name = stringField(body.name, 200)
  const email = stringField(body.email, 320)
  const phone = stringField(body.phone, 50)
  const company = stringField(body.company, 200)
  const message = stringField(body.message)
  const requestedPlan = stringField(body.plan, 100)
  const plan = requestedPlan === trialPlan().name ? requestedPlan : trialPlan().name
  const source = stringField(body.source, 500)
  const teamSize = stringField(body.team_size, 50)
  const utm = utmField(body.utm)

  if (!name || !email) {
    return NextResponse.json({ error: 'Name and email are required' }, { status: 400 })
  }

  const lead: WebsiteLead = {
    type: 'trial',
    name,
    email,
    phone,
    company,
    message,
    plan,
    source,
    utm,
    teamSize,
  }

  const result = await deliverLead({
    lead,
    sendEmail: async () => {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: {
          user: process.env.GMAIL_EMAIL,
          pass: process.env.GMAIL_APP_PASSWORD,
        },
      })

      const htmlContent = `
        <h2>New Trial Request - BUILDER BASE</h2>
        <p><strong>Plan:</strong> ${escapeHtml(plan || 'Not specified')}</p>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Company:</strong> ${escapeHtml(company)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
        <p><strong>Team Size:</strong> ${escapeHtml(teamSize)}</p>
        ${message ? `<p><strong>Message:</strong> ${escapeHtml(message)}</p>` : ''}
        ${source ? `<p><strong>Source:</strong> ${escapeHtml(source)}</p>` : ''}
        <hr>
        <p><em>Submitted from builderbase.co.nz trial form</em></p>
      `

      await transporter.sendMail({
        from: process.env.GMAIL_EMAIL,
        to: 'office@builderbase.co.nz',
        subject: 'New Trial Request - BUILDER BASE',
        html: htmlContent,
      })
    },
  })

  if (!result.ok) {
    return NextResponse.json(
      { error: 'Failed to save trial request' },
      { status: 500 }
    )
  }

  // Ping the trial bot after the response is sent. The Firestore save and
  // office email above have already finished. A slow or failed ping stays
  // off this response.
  scheduleTrialLeadWebhook(lead, { after })

  return NextResponse.json(
    { success: true, saved: result.saved, emailed: result.emailed },
    { status: 200 }
  )
}
