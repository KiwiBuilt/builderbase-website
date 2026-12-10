import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  CLIENT_PORTAL_FAQ_ANSWER,
  CREW_SITE_ACCESS_FAQ_ANSWER,
  DATA_RETENTION_FAQ_ANSWER,
  EXTRA_USER_ADDON_COPY,
  FOUNDING_MEMBER_BODY,
  FOUNDING_MEMBER_TITLE,
  PLANS,
  PRICING_FAQ_ANSWER,
  SITE_DESCRIPTION,
  TRIAL_FAQ_ANSWER,
  TRIAL_SETUP_COPY,
  XERO_FAQ_ANSWER,
  trialPlan,
} from './pricing.ts'

describe('public pricing copy', () => {
  it('leads with Essential and keeps Basic and Professional off sale', () => {
    const [essential, basic, professional] = PLANS
    assert.equal(essential.name, 'Essential')
    assert.equal(essential.priceMonthly, 69)
    assert.equal(essential.users, 5)
    assert.equal(essential.activeProjects, 'Unlimited')
    assert.equal(essential.available, true)
    assert.ok(essential.features.includes('Client Portal'))
    assert.equal(essential.features.some((feature) => /xero/i.test(feature)), false)
    assert.equal(basic.priceMonthly, 149)
    assert.equal(basic.available, false)
    assert.ok(basic.features.includes('Xero sync'))
    assert.equal(professional.priceMonthly, 349)
    assert.equal(professional.available, false)
    assert.equal(trialPlan().name, 'Essential')
  })

  it('states NZD excl. GST, a 24-hour Essential trial, 90-day retention, and free export', () => {
    assert.match(EXTRA_USER_ADDON_COPY, /\$25\/user\/month/)
    assert.match(EXTRA_USER_ADDON_COPY, /NZD excl\. GST/)
    assert.match(PRICING_FAQ_ANSWER, /\$69\/month NZD excl\. GST/)
    assert.match(PRICING_FAQ_ANSWER, /\$149\/month NZD excl\. GST/)
    assert.match(PRICING_FAQ_ANSWER, /\$349\/month NZD excl\. GST/)
    assert.match(SITE_DESCRIPTION, /NZD excl\. GST/)
    assert.match(SITE_DESCRIPTION, /within 24 hours/)
    assert.doesNotMatch(SITE_DESCRIPTION, /14-day/)
    assert.match(TRIAL_SETUP_COPY, /within 24 hours/)
    assert.match(TRIAL_SETUP_COPY, /Essential/)
    assert.match(TRIAL_SETUP_COPY, /No credit card required/)
    assert.match(TRIAL_FAQ_ANSWER, /full Essential plan/)
    assert.doesNotMatch(TRIAL_FAQ_ANSWER, /all features/i)
    assert.match(DATA_RETENTION_FAQ_ANSWER, /90 days/)
    assert.match(DATA_RETENTION_FAQ_ANSWER, /free/)
    assert.doesNotMatch(DATA_RETENTION_FAQ_ANSWER, /30 days/)
    assert.match(XERO_FAQ_ANSWER, /Essential does not include Xero sync/)
    assert.match(CLIENT_PORTAL_FAQ_ANSWER, /included on Essential/)
    assert.match(CREW_SITE_ACCESS_FAQ_ANSWER, /mobile-friendly/)
    assert.match(CREW_SITE_ACCESS_FAQ_ANSWER, /not an offline app/)
    assert.doesNotMatch(CREW_SITE_ACCESS_FAQ_ANSWER, /work offline|offline-capable|syncs when/i)
    assert.doesNotMatch(`${FOUNDING_MEMBER_TITLE} ${FOUNDING_MEMBER_BODY}`, /limited time/i)
    assert.doesNotMatch(FOUNDING_MEMBER_BODY, /coming soon/i)
  })
})
