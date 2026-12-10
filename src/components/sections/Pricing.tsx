'use client'

import { useState, useEffect } from 'react'
import { trackEvent } from '@/lib/analytics'
import {
  CLIENT_PORTAL_FAQ_ANSWER,
  CREW_SITE_ACCESS_FAQ_ANSWER,
  DATA_RETENTION_FAQ_ANSWER,
  EXTRA_USER_ADDON_COPY,
  FOUNDING_MEMBER_BODY,
  FOUNDING_MEMBER_TITLE,
  PLANS,
  PRICE_CURRENCY_LABEL,
  PRICING_FAQ_ANSWER,
  TRIAL_FAQ_ANSWER,
  XERO_FAQ_ANSWER,
  type PricingPlan,
} from '@/lib/pricing'
import TrialModal from '../TrialModal'

function PlanFacts({ plan }: { plan: PricingPlan }) {
  return (
    <>
      <div style={{ marginBottom: '16px' }}>
        <span style={{ fontSize: '40px', fontWeight: 800, color: '#0f2744', lineHeight: 1 }}>{plan.price}</span>
        <span style={{ color: '#475569' }}>{plan.period}</span>
        <div style={{ marginTop: '6px', fontSize: '13px', fontWeight: 700, color: '#0f766e' }}>{PRICE_CURRENCY_LABEL}</div>
        {plan.annualPrice ? (
          <div style={{ marginTop: '8px', fontSize: '13px', color: '#64748b' }}>
            <span style={{ color: '#0f766e', fontWeight: 700 }}>{plan.annualSavings}. </span>
            {plan.annualPrice}/year billed annually, {PRICE_CURRENCY_LABEL}.
          </div>
        ) : null}
      </div>
      <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #E5E7EB' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
          Limits
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '14px' }}>
          <div>
            <div style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700 }}>Users</div>
            <div style={{ color: '#0f2744', fontWeight: 700 }}>{plan.usersLabel}</div>
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700 }}>Projects</div>
            <div style={{ color: '#0f2744', fontWeight: 700 }}>{plan.activeProjects}</div>
          </div>
        </div>
      </div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '12px' }}>
        {plan.available ? 'Included' : 'Planned'}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {plan.features.map((feature) => (
          <div key={feature} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="#0f766e" aria-hidden="true" style={{ flex: 'none', marginTop: '2px' }}>
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span style={{ color: '#334155', fontSize: '14px', lineHeight: 1.45 }}>{feature}</span>
          </div>
        ))}
      </div>
    </>
  )
}

export default function Pricing() {
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<string | undefined>(undefined)
  const activePlans = PLANS.filter((plan) => plan.available)
  const roadmapPlans = PLANS.filter((plan) => !plan.available)

  useEffect(() => {
    trackEvent({ event: 'pricing_viewed' })
  }, [])

  return (
    <section id="pricing" className="pricing-section">
      <div className="container-custom">
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 800, color: '#0f2744', lineHeight: 1.1 }}>
            Simple, transparent pricing
          </h2>
          <p style={{ maxWidth: '40rem', margin: '0 auto', color: '#475569', fontSize: '1.125rem', lineHeight: 1.6 }}>
            Prices are in New Zealand dollars and exclude GST. {EXTRA_USER_ADDON_COPY}.
          </p>
        </div>

        <div className="pricing-founding">
          <p className="pricing-founding-kicker">{FOUNDING_MEMBER_TITLE}</p>
          <p className="pricing-founding-body">{FOUNDING_MEMBER_BODY}</p>
        </div>

        <div className="pricing-active-list">
          {activePlans.map((plan) => (
            <article key={plan.name} className="pricing-active-card">
              {plan.badge ? <p className="pricing-active-badge">{plan.badge}</p> : null}
              <h3 className="pricing-plan-name">{plan.name}</h3>
              <p className="pricing-plan-description">{plan.description}</p>
              <PlanFacts plan={plan} />
              <button
                type="button"
                className="pricing-trial-button"
                onClick={() => {
                  setSelectedPlan(plan.name)
                  setModalOpen(true)
                }}
              >
                Request free trial
              </button>
              <p className="pricing-trial-note">Full Essential features. Set up within 24 hours. No credit card.</p>
            </article>
          ))}
        </div>

        <div className="pricing-roadmap">
          <h3 className="pricing-roadmap-title">On the roadmap</h3>
          <p className="pricing-roadmap-intro">
            Basic and Professional are later plans. They are priced here so you can see where the product is going. They cannot be purchased yet, and they are not part of the Essential trial.
          </p>
          <div className="pricing-roadmap-grid">
            {roadmapPlans.map((plan) => (
              <article key={plan.name} className="pricing-roadmap-card">
                <p className="pricing-roadmap-badge">{plan.badge || 'Roadmap'}</p>
                <h3 className="pricing-plan-name">{plan.name}</h3>
                <p className="pricing-plan-description">{plan.description}</p>
                <PlanFacts plan={plan} />
                <p className="pricing-roadmap-status">Not open for purchase yet. Essential is the plan you can start today.</p>
              </article>
            ))}
          </div>
        </div>

        <div className="pricing-faq">
          <h3 className="pricing-faq-title">Frequently asked questions</h3>
          <div className="pricing-faq-grid">
            {[
              { q: 'What are the monthly prices?', a: PRICING_FAQ_ANSWER },
              { q: 'Can the crew use it on site?', a: CREW_SITE_ACCESS_FAQ_ANSWER },
              { q: 'Is the client portal included?', a: CLIENT_PORTAL_FAQ_ANSWER },
              { q: 'Can I integrate with Xero?', a: XERO_FAQ_ANSWER },
              { q: 'How does the free trial work?', a: TRIAL_FAQ_ANSWER },
              { q: 'What happens to my data if I cancel?', a: DATA_RETENTION_FAQ_ANSWER },
            ].map((item) => (
              <div key={item.q}>
                <h4 className="pricing-faq-question">{item.q}</h4>
                <p className="pricing-faq-answer">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <TrialModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        preSelectedPlan={selectedPlan}
      />
    </section>
  )
}
