import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage from '@/components/info/InfoPage'
import { SITE_NAME, SITE_OG_IMAGE_URL, SITE_URL } from '@/lib/site'

const title = `Privacy Policy | ${SITE_NAME}`
const description =
  'How BuilderBase collects, uses, and keeps personal information under the New Zealand Privacy Act 2020, including free data export. Data is never deleted after cancellation.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/privacy` },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/privacy`,
    title,
    description,
    siteName: SITE_NAME,
    images: [{ url: SITE_OG_IMAGE_URL, width: 1200, height: 630, alt: `${SITE_NAME} privacy policy` }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [SITE_OG_IMAGE_URL],
  },
}

export default function PrivacyPage() {
  return (
    <InfoPage
      kicker="Privacy Act 2020"
      title="Privacy policy"
      lede="Last updated 29 July 2026. This is the BuilderBase privacy policy for the app at app.builderbase.co.nz and for this website. It follows the New Zealand Privacy Act 2020 and the Information Privacy Principles. Where the GDPR applies to a person, we honour those duties as well."
    >
      <h2>1. Who is responsible</h2>
      <p>
        BuilderBase (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is the data controller for personal information collected through
        the construction management service (the &quot;Service&quot;) and through this website. Kiwi Built owns BuilderBase.
        That ownership does not give Kiwi Built access to another company&apos;s workspace. See{' '}
        <Link href="/trust">Trust</Link> for how the company silos work.
      </p>

      <h2>2. Information we collect</h2>
      <h3>Information you give us</h3>
      <ul>
        <li>Account details: company name, business registration, contact details, names, email addresses, phone numbers, payment credentials, and roles.</li>
        <li>Business and job data: project files, site addresses, client records, staff and subcontractor details, invoices, estimates, bills, purchase orders, pricing, labour rates, photos, site diaries, checklists, and messages inside the Service.</li>
        <li>Support details: the problem you describe, the ticket, and any temporary support code you generate.</li>
        <li>Website enquiries: name, company, email, phone, team size, and the message you send on a trial or demo form.</li>
      </ul>
      <h3>Information collected automatically</h3>
      <ul>
        <li>Usage and diagnostics: device, operating system, browser, IP address, access times, and error logs.</li>
        <li>Website analytics: pages viewed on this marketing site, and a rough device type. Admin pages are not included in that page-view log.</li>
        <li>Support-session telemetry: when a support session you authorised is active, the Service logs the routes visited, dwell time, and the ticket, so the session has an audit trail.</li>
        <li>Audit logs: API reads and writes, sign-in events, and administration actions are logged through Google Cloud Audit Logs and Firestore audit trails.</li>
      </ul>

      <h2>3. How we use it</h2>
      <p>We use personal information to:</p>
      <ul>
        <li>Run the Service: store job data, let your team work together, calculate estimates, issue invoices, and run integrations you turn on, such as Xero where your plan includes it.</li>
        <li>Answer a trial or demo request from this website, including email to our office and, for a trial request, a webhook to our own setup workflow.</li>
        <li>Provide support, and only inside a workspace when you have issued a support code for that ticket.</li>
        <li>Keep the Service secure, detect abuse, and meet New Zealand law.</li>
      </ul>
      <p>
        We do not sell, rent, or trade your personal information or your commercial data. Pricing, labour rates,
        margins, and tender figures seen during authorised support are confidential. BuilderBase and its people
        do not use them for commercial advantage.
      </p>

      <h2>4. Support access</h2>
      <p>
        Support staff do not have a standing login to subscriber workspaces. An administrator can enter a company
        only when someone in that company generates a temporary support code and links it to a support ticket.
        During the session the product shows a banner with the admin identity, the ticket, and the page being
        viewed. You can end the session from that banner. Each session stores an audit record: ticket, start and
        end, pages visited, and whether the admin or the user closed it.
      </p>
      <p>
        If BuilderBase, its operators, or an affiliated business has a direct commercial interest in the same
        project or tender, support will not log into the account for that item. That rule is section 3.4 of the
        Terms and is explained on the <Link href="/trust">trust page</Link>.
      </p>

      <h2>5. Where data is stored</h2>
      <p>
        The Service runs on Google Cloud Platform and Firebase. Firestore holds structured business data. Firebase
        Storage holds documents. Firebase Auth handles sign-in. App Check helps block scripted abuse of the APIs.
        The primary region is Australia and New Zealand. Firestore point-in-time recovery keeps a 7-day recovery
        window. The infrastructure providers maintain ISO 27001, SOC 2/3, and PCI DSS certifications for their
        own platforms.
      </p>
      <p>
        Database reads, writes, and administration actions are written to Google Cloud Audit Logs. Those logs are
        append-only. Turning logging off, or changing the logging policy, itself creates an admin-activity record.
      </p>

      <h2>6. Security</h2>
      <ul>
        <li>Data in transit uses TLS. Data at rest in Firebase and Google Cloud uses AES-256 encryption.</li>
        <li>Browser API keys are restricted by domain and protected with Firebase App Check.</li>
        <li>If a privacy breach creates a risk of serious harm, we notify affected people and the New Zealand Privacy Commissioner as the Privacy Act 2020 requires.</li>
      </ul>

      <h2>7. Who else receives data</h2>
      <ul>
        <li>Google Cloud Platform and Firebase, to host the database, files, authentication, and audit logs.</li>
        <li>Google Gemini, for assistive features inside the product. Customer business data is not used to train public AI models. People still make the business decisions.</li>
        <li>Xero, only if you connect it. Essential does not include Xero sync. Basic and Professional include Xero sync.</li>
        <li>Email delivery for trial and demo requests sent from this website, to office@builderbase.co.nz.</li>
        <li>A court, a New Zealand regulator, or another legal duty, including a request under the Commerce Act 1986, when the law requires disclosure.</li>
      </ul>
      <p>People you invite into your own company, including clients you add to the portal, see what your roles allow them to see. They do not see other companies.</p>

      <h2>8. Your rights</h2>
      <p>Under the Privacy Act 2020 you can:</p>
      <ul>
        <li>Ask for access to personal information we hold about you (IPP 6).</li>
        <li>Ask us to correct it if it is wrong (IPP 7).</li>
        <li>Export your company dataset for free, at any time, as structured JSON from Company Settings → Export Data. There is no export fee.</li>
        <li>Your data is never deleted. After you cancel a subscription, a cancelled or downgraded plan takes effect at the end of the paid month. If a renewal payment fails, there are 5 days of grace, then the account locks, and the data is kept. There are no refunds. You can export your company data for free at any time.</li>
        <li>Complain to us, or to the Office of the Privacy Commissioner at privacy.org.nz.</li>
      </ul>

      <h2>9. This website</h2>
      <p>
        Trial and demo forms on builderbase.co.nz collect the fields you fill in so we can set up an Essential
        trial or book a demo. A hidden field is there for bots. Submissions that fill it are discarded and are
        not emailed. We also limit how many form posts one network address can send in a short period.
      </p>
      <p>
        Page-view analytics on the public site help us see which pages are used. They are not a customer list.
        The analytics summary in the admin dashboard is only available to a signed-in admin.
      </p>

      <h2>10. Changes</h2>
      <p>
        We will update this policy when the product or the law changes. If a change is material, we will tell
        account holders by email or in the app at least 30 days before it takes effect. The date at the top of
        this page is the current version.
      </p>

      <h2>11. Contact</h2>
      <p>Privacy Officer</p>
      <ul>
        <li>
          Privacy: <a href="mailto:privacy@builderbase.co.nz">privacy@builderbase.co.nz</a>
        </li>
        <li>
          Support: <a href="mailto:support@builderbase.co.nz">support@builderbase.co.nz</a>
        </li>
        <li>
          Website: <a href="mailto:office@builderbase.co.nz">office@builderbase.co.nz</a>
        </li>
      </ul>
      <p>
        The app terms are at{' '}
        <a href="https://app.builderbase.co.nz/terms" target="_blank" rel="noopener noreferrer">
          app.builderbase.co.nz/terms
        </a>
        . This page is the privacy policy for both the website and the Service.
      </p>
    </InfoPage>
  )
}
