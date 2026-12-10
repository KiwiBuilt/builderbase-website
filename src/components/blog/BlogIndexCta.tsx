'use client'

import { useState } from 'react'
import TrialModal from '@/components/TrialModal'

export default function BlogIndexCta() {
  const [open, setOpen] = useState(false)

  return (
    <section className="blog-index-cta" aria-label="Start a free trial">
      <div>
        <h2>Ready to run the job from one place?</h2>
        <p>Costs, diaries, and the team in one system. Start a 14-day trial.</p>
      </div>
      <button type="button" className="blog-index-cta-action" onClick={() => setOpen(true)}>
        Start free trial
      </button>
      <TrialModal isOpen={open} onClose={() => setOpen(false)} />
    </section>
  )
}
