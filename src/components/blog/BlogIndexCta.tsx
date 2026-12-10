'use client'

import { useState } from 'react'
import TrialModal from '@/components/TrialModal'

export default function BlogIndexCta() {
  const [open, setOpen] = useState(false)

  return (
    <section className="blog-index-cta" aria-label="Start a free trial">
      <div>
        <h2>Ready to run the job from one place?</h2>
        <p>Timesheets, job costing, and client updates in one system. We set up a free Essential trial within 24 hours. No credit card.</p>
      </div>
      <button type="button" className="blog-index-cta-action" onClick={() => setOpen(true)}>
        Request free trial
      </button>
      <TrialModal isOpen={open} onClose={() => setOpen(false)} />
    </section>
  )
}
