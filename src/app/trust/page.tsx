import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage from '@/components/info/InfoPage'
import { SITE_NAME, SITE_OG_IMAGE_URL, SITE_URL } from '@/lib/site'

const title = `Trust | ${SITE_NAME}`
const description =
  'Kiwi Built owns BuilderBase. Your rates, margins, and clients stay in your company. Support access to a subscriber workspace needs a code you generate.'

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
        Support access to a subscriber workspace waits on a code from that company.
      </p>
      <ul>
        <li>An owner, admin, or manager generates a temporary support code and ties it to a support ticket.</li>
        <li>Support uses that code to enter the subscriber workspace.</li>
        <li>The code expires after 2 hours. It is not a standing key.</li>
        <li>While a session is open, your team sees a banner that names the support session and the page being viewed.</li>
        <li>Anyone in the company can end the session from that banner.</li>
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
        We log administrative access and support sessions, and we keep those logs so they cannot be edited in the
        normal course of use. A support session records the ticket, when it started and ended, the pages visited,
        and whether you or support closed it.
      </p>

      <h2>Where it is hosted</h2>
      <p>
        BuilderBase runs on Google Cloud and Firebase. Structured business data is in Firestore. Files and sign-in
        are handled by Firebase Storage and Firebase Auth. Those providers may process data in the regions where
        their services run. Traffic is encrypted in transit, and stored data is encrypted at rest.
      </p>

      <h2>Leaving, exporting, and keeping your data</h2>
      <p>
        You can export your company data for free at any time from Company Settings, as JSON and CSV. You do
        not pay an extra fee to take your data with you. If the account is locked, the account owner can still
        open Company Settings and export.
      </p>
      <p>
        If you cancel or downgrade, the change takes effect at the end of the paid month. We keep the data so you
        can export it or come back. There are no refunds. If a renewal payment fails, there are 5 days of grace,
        then the account locks, and the data is kept. If the account owner asks us in writing to delete the
        company&apos;s data, we will delete it within 30 days, apart from records we must keep by law and backups,
        which roll off in the normal cycle.
      </p>
      <p>
        The same commitments are written up in the <Link href="/privacy">privacy policy</Link>. Questions about
        a specific job or a support session: <a href="mailto:privacy@builderbase.co.nz">privacy@builderbase.co.nz</a>.
      </p>
    </InfoPage>
  )
}
