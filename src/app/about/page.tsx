import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage from '@/components/info/InfoPage'
import { TRIAL_SETUP_COPY } from '@/lib/pricing'
import { SITE_NAME, SITE_OG_IMAGE_URL, SITE_URL } from '@/lib/site'

const title = `About | ${SITE_NAME}`
const description =
  'BuilderBase is built by Corey Brown, a Registered Master Builder in Lower Hutt who runs Kiwi Built. It is used every day on real New Zealand residential jobs.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/about`,
    title,
    description,
    siteName: SITE_NAME,
    images: [{ url: SITE_OG_IMAGE_URL, width: 1200, height: 630, alt: `${SITE_NAME} about` }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [SITE_OG_IMAGE_URL],
  },
}

export default function AboutPage() {
  return (
    <InfoPage
      kicker="About BuilderBase"
      title="Built on a real building company"
      lede="BuilderBase comes from the office of a New Zealand residential builder, not from a generic software template."
    >
      <h2>Corey Brown, Lower Hutt</h2>
      <p>
        BuilderBase is built by Corey Brown, a Registered Master Builder in Lower Hutt. He runs{' '}
        <a href="https://www.kiwi-built.nz" target="_blank" rel="noopener noreferrer">
          Kiwi Built
        </a>
        , and Kiwi Built owns BuilderBase.
      </p>
      <p>
        The product was made for the work Kiwi Built actually does: residential construction in New Zealand.
        Variations, timesheets, job costs, and the update a client is waiting on. Those are the jobs it is
        shaped around.
      </p>

      <h2>Kiwi Built is customer zero</h2>
      <p>
        Kiwi Built uses BuilderBase on its own jobs, every working day. That is the proof we will stand behind.
        The rough edges show up on a real site and a real invoice, and that is where they get fixed.
      </p>
      <p>
        We are not publishing a customer count, a logo wall, or quotes from other builders. If that changes, it
        will be because those builders said so.
      </p>

      <h2>Your company is not Kiwi Built&apos;s company</h2>
      <p>
        Using a tool built by another builder only works if your rates and clients stay private. Each building
        company is a separate workspace. Kiwi Built cannot open yours, and support cannot enter without a
        temporary code you generate. That is set out on the <Link href="/trust">trust page</Link>.
      </p>

      <h2>Try Essential</h2>
      <p>
        Essential is $69 a month, NZD excluding GST, for 5 users and unlimited
        projects. {TRIAL_SETUP_COPY} Basic ($149/month) and Professional ($349/month) are available now in the app.
      </p>
      <p>
        <Link href="/#pricing">See pricing</Link>
        {' · '}
        <a href="mailto:office@builderbase.co.nz">office@builderbase.co.nz</a>
      </p>
    </InfoPage>
  )
}
