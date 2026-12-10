'use client'

import { useState } from 'react'
import Link from 'next/link'
import TrialModal from '@/components/TrialModal'
import { TRIAL_SETUP_COPY } from '@/lib/pricing'

export default function BlogPostCta() {
  const [open, setOpen] = useState(false)

  return (
    <section className="blog-post-cta" aria-label="Request a free trial">
      <p className="blog-post-cta-kicker">Free Essential trial</p>
      <h2>Run the job from one place</h2>
      <p>{TRIAL_SETUP_COPY}</p>
      <div className="blog-post-cta-actions">
        <button type="button" className="blog-post-cta-primary" onClick={() => setOpen(true)}>
          Request free trial
        </button>
        <Link href="/#pricing" className="blog-post-cta-secondary">
          See Essential pricing
        </Link>
      </div>
      <TrialModal isOpen={open} onClose={() => setOpen(false)} />
    </section>
  )
}
