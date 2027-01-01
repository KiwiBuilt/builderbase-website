import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  BILLING_FAQ_ANSWER,
  CANCEL_FAQ_ANSWER,
  CLIENT_PORTAL_FAQ_ANSWER,
  CREW_SITE_ACCESS_FAQ_ANSWER,
  DATA_RETENTION_FAQ_ANSWER,
  EXTRA_USER_ADDON_COPY,
  FAILED_PAYMENT_FAQ_ANSWER,
  FOUNDING_MEMBER_BODY,
  FOUNDING_MEMBER_TITLE,
  PAID_PLAN_START_COPY,
  PLAN_CHANGE_FAQ_ANSWER,
  PLANS,
  PRICING_FAQ_ANSWER,
  SITE_DESCRIPTION,
  TRIAL_FAQ_ANSWER,
  TRIAL_SETUP_COPY,
  XERO_FAQ_ANSWER,
  isTrialPlan,
  trialPlan,
} from './pricing.ts'

describe('public pricing copy', () => {
  it('leads with Essential and lists Basic and Professional as available now', () => {
    const [essential, basic, professional] = PLANS
    assert.equal(essential.name, 'Essential')
    assert.equal(essential.priceMonthly, 69)
    assert.equal(essential.users, 5)
    assert.equal(essential.activeProjects, 'Unlimited')
    assert.equal(essential.available, true)
    assert.ok(essential.features.includes('Client Portal'))
    assert.equal(essential.features.some((feature) => /xero/i.test(feature)), false)
    assert.equal(basic.name, 'Basic')
    assert.equal(basic.priceMonthly, 149)
    assert.equal(basic.users, 5)
    assert.equal(basic.activeProjects, 'Unlimited')
    assert.equal(basic.available, true)
    assert.ok(basic.features.includes('Xero sync'))
    assert.equal(professional.name, 'Professional')
    assert.equal(professional.priceMonthly, 349)
    assert.equal(professional.users, 25)
    assert.equal(professional.activeProjects, 'Unlimited')
    assert.equal(professional.available, true)
    assert.equal(trialPlan().name, 'Essential')
    assert.equal(isTrialPlan(essential), true)
    assert.equal(isTrialPlan(basic), false)
    assert.equal(isTrialPlan(professional), false)
    assert.equal(PLANS.some((plan) => /enterprise/i.test(plan.name)), false)
  })

  it('states NZD excl. GST, a 24-hour Essential trial, kept data after cancellation, and free export', () => {
    assert.match(EXTRA_USER_ADDON_COPY, /\$25\/user\/month/)
    assert.match(EXTRA_USER_ADDON_COPY, /NZD excl\. GST/)
    assert.match(PRICING_FAQ_ANSWER, /\$69\/month NZD excl\. GST/)
    assert.match(PRICING_FAQ_ANSWER, /\$149\/month NZD excl\. GST/)
    assert.match(PRICING_FAQ_ANSWER, /\$349\/month NZD excl\. GST/)
    assert.match(PRICING_FAQ_ANSWER, /5 users/)
    assert.match(PRICING_FAQ_ANSWER, /25 users/)
    assert.match(PRICING_FAQ_ANSWER, /available now/)
    assert.doesNotMatch(PRICING_FAQ_ANSWER, /roadmap|coming soon|cannot be purchased/i)
    assert.match(SITE_DESCRIPTION, /NZD excl\. GST/)
    assert.match(SITE_DESCRIPTION, /within 24 hours/)
    assert.match(SITE_DESCRIPTION, /available now/)
    assert.doesNotMatch(SITE_DESCRIPTION, /roadmap|coming soon/i)
    assert.doesNotMatch(SITE_DESCRIPTION, /14-day/)
    assert.match(TRIAL_SETUP_COPY, /within 24 hours/)
    assert.match(TRIAL_SETUP_COPY, /Essential/)
    assert.match(TRIAL_SETUP_COPY, /No credit card required/)
    assert.match(TRIAL_FAQ_ANSWER, /full Essential plan/)
    assert.match(TRIAL_FAQ_ANSWER, /https:\/\/app\.builderbase\.co\.nz/)
    assert.match(TRIAL_FAQ_ANSWER, /Settings > Plans/)
    assert.doesNotMatch(TRIAL_FAQ_ANSWER, /all features/i)
    assert.doesNotMatch(TRIAL_FAQ_ANSWER, /roadmap/i)
    assert.match(PAID_PLAN_START_COPY, /Settings > Plans/)
    assert.match(DATA_RETENTION_FAQ_ANSWER, /keep your company data after you cancel/)
    assert.match(DATA_RETENTION_FAQ_ANSWER, /end of the month you have paid for/)
    assert.match(DATA_RETENTION_FAQ_ANSWER, /free/)
    assert.match(DATA_RETENTION_FAQ_ANSWER, /within 30 days/)
    assert.doesNotMatch(DATA_RETENTION_FAQ_ANSWER, /never deleted|90 days/)
    assert.equal(PLANS.some((plan) => 'annualPrice' in plan || 'annualSavings' in plan), false)
    assert.doesNotMatch(`${PRICING_FAQ_ANSWER} ${SITE_DESCRIPTION} ${BILLING_FAQ_ANSWER}`, /annual/i)
    assert.match(XERO_FAQ_ANSWER, /Essential does not include Xero sync/)
    assert.doesNotMatch(XERO_FAQ_ANSWER, /roadmap/i)
    assert.match(CLIENT_PORTAL_FAQ_ANSWER, /included on Essential/)
    assert.match(CREW_SITE_ACCESS_FAQ_ANSWER, /mobile-friendly/)
    assert.match(CREW_SITE_ACCESS_FAQ_ANSWER, /not an offline app/)
    assert.doesNotMatch(CREW_SITE_ACCESS_FAQ_ANSWER, /work offline|offline-capable|syncs when/i)
    assert.doesNotMatch(`${FOUNDING_MEMBER_TITLE} ${FOUNDING_MEMBER_BODY}`, /limited time/i)
    assert.doesNotMatch(FOUNDING_MEMBER_BODY, /coming soon|roadmap|not for sale/i)
  })

  it('states monthly card billing, cancel, plan-change, and failed-payment policy', () => {
    assert.match(BILLING_FAQ_ANSWER, /billed monthly by card/)
    assert.match(BILLING_FAQ_ANSWER, /Stripe emails a receipt each month/)
    assert.match(BILLING_FAQ_ANSWER, /invoices can be downloaded in the app/)
    assert.match(CANCEL_FAQ_ANSWER, /no refunds/i)
    assert.match(CANCEL_FAQ_ANSWER, /end of the month you have paid for/)
    assert.match(CANCEL_FAQ_ANSWER, /resume before then/)
    assert.match(PLAN_CHANGE_FAQ_ANSWER, /Upgrades take effect straight away/)
    assert.match(PLAN_CHANGE_FAQ_ANSWER, /prorated difference/)
    assert.match(PLAN_CHANGE_FAQ_ANSWER, /renewal date stays the same/)
    assert.match(PLAN_CHANGE_FAQ_ANSWER, /Downgrades take effect at the end of the paid month/)
    assert.match(FAILED_PAYMENT_FAQ_ANSWER, /5 days/)
    assert.match(FAILED_PAYMENT_FAQ_ANSWER, /locked until payment is updated/)
    assert.match(FAILED_PAYMENT_FAQ_ANSWER, /data is kept/)
    assert.match(FAILED_PAYMENT_FAQ_ANSWER, /Company Settings/)
    assert.doesNotMatch(FAILED_PAYMENT_FAQ_ANSWER, /never deleted/)
    assert.doesNotMatch(DATA_RETENTION_FAQ_ANSWER, /never deleted/)
  })
})
