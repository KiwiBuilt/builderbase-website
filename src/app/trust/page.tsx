import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage from '@/components/info/InfoPage'
import { SITE_NAME, SITE_OG_IMAGE_URL, SITE_URL } from '@/lib/site'

const title = `Trust | ${SITE_NAME}`
const description =
  'Kiwi Built owns BuilderBase. Your rates, margins, and clients stay in your company. Support cannot open your workspace without a code you generate.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/trust` },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/trust`,
    title,
    description,
    siteName: SITE_NAME,
    images: [{ url: SITE_OG_IMAGE_URL, width: 1200, height: 630, alt: `${SITE_NAME} trust` }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [SITE_OG_IMAGE_URL],
  },
}

export default function TrustPage() {
  return (
    <InfoPage
      kicker="Security and independence"
      title="Your jobs stay yours"
      lede="Kiwi Built owns BuilderBase. That does not give Kiwi Built, or any other builder, a window into your rates, margins, or clients."
    >
      <aside className="info-callout">
        <p>
          <strong>Can a competing builder see my rates, margins, or clients?</strong>
        </p>
        <p>
          No. Each building company is a separate workspace. Kiwi Built&apos;s jobs sit in Kiwi Built&apos;s company.
          Your company is a different silo. Staff in one company cannot open another company&apos;s rates, margins,
          clients, or files. Owning the software is not the same as being a user inside your account.
        </p>
      </aside>

      <h2>Company silos</h2>
      <p>
        BuilderBase is built as one workspace per building company. A login only sees the company it belongs to.
        There is no shared job book, no shared price list, and no way for one subscriber to browse another
        subscriber&apos;s clients. Kiwi Built uses BuilderBase on its own residential work in Lower Hutt. That
        workspace is Kiwi Built&apos;s. It is not a back door into yours.
      </p>

      <h2>Support needs a code you issue</h2>
      <p>
        Nobody on the BuilderBase team can open your company because they feel like helping. Support access
        waits on you.
      </p>
      <ul>
        <li>You generate a temporary support code in your account and tie it to a support ticket.</li>
        <li>Without that code, support cannot enter the workspace.</li>
        <li>The code is time-limited. It is not a standing key.</li>
        <li>While a session is open, your team sees a banner that names the support session and the page being viewed.</li>
        <li>Anyone in the company can end the session from that banner. Access stops immediately.</li>
      </ul>

      <h2>If we are competing for the same job</h2>
      <p>
        This matches section 3.4 of the BuilderBase Terms. If you ask for help on a project, estimate, or tender
        where BuilderBase, its operators, or an affiliated business — including Kiwi Built — has a direct commercial
        interest, support will not log into the account for that item.
      </p>
      <p>
        Help in that case stays on the phone, or on a screen you share and you control. A competing builder does
        not handle your tender. That separation is the Commerce Act commitment: commercially sensitive information
        is not passed across a live competitive interest.
      </p>

      <h2>What gets written down</h2>
      <p>
        Support sessions and database activity are audit logged. A support session records the ticket, when it
        started and ended, the pages visited, and whether you or support closed it. Google Cloud Audit Logs and
        the Firestore audit trail are append-only. They are there so access can be checked later, not so it can
        be quietly edited.
      </p>

      <h2>Where it is hosted</h2>
      <p>
        BuilderBase runs on Google Cloud and Firebase. Structured business data is in Firestore. Files and sign-in
        are handled by Firebase Storage and Firebase Auth. The primary data region is Australia and New Zealand.
        Traffic is encrypted in transit, and stored data is encrypted at rest.
      </p>

      <h2>Leaving, exporting, and keeping your data</h2>
      <p>
        You can export your company data for free at any time from Company Settings, as structured JSON. You do
        not pay an extra fee to take your data with you.
      </p>
      <p>
        If you cancel or downgrade, the change takes effect at the end of the paid month. Your data is never
        deleted, so you can export or come back. There are no refunds. If a renewal payment fails, there are 5
        days of grace, then the account locks, and the data is kept.
      </p>
      <p>
        The same commitments are written up in the <Link href="/privacy">privacy policy</Link>. Questions about
        a specific job or a support session: <a href="mailto:privacy@builderbase.co.nz">privacy@builderbase.co.nz</a>.
      </p>
    </InfoPage>
  )
}
