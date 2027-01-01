import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage from '@/components/info/InfoPage'
import { SITE_NAME, SITE_OG_IMAGE_URL, SITE_URL } from '@/lib/site'

const title = `Privacy Policy | ${SITE_NAME}`
const description =
  'How BuilderBase collects, uses, and keeps personal information under the New Zealand Privacy Act 2020, including location, website analytics, and free data export.'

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
      lede="Last updated 2 January 2027. This is the BuilderBase privacy policy for the app at app.builderbase.co.nz, the staff app, and this website. It follows the New Zealand Privacy Act 2020 and the Information Privacy Principles. Where the GDPR applies to a person, we honour those duties as well."
    >
      <h2>1. Who we are</h2>
      <p>
        BuilderBase (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is operated by Corey Brown, Lower Hutt, New Zealand.
        The Service is the construction management app at app.builderbase.co.nz, including the staff portal and the
        staff app. This website is builderbase.co.nz.
      </p>
      <p>
        For account, billing, and website enquiry information, BuilderBase decides how personal information is handled.
        For information a subscriber enters about its clients, staff, and subcontractors, the subscriber is responsible
        under the Privacy Act 2020, and BuilderBase holds and processes it only to provide the Service. If a client or
        staff member contacts us about their information, we will refer them to the subscriber and help the subscriber
        respond.
      </p>
      <p>
        Kiwi Built uses BuilderBase on its own jobs. That does not give Kiwi Built access to another company&apos;s
        workspace. See <Link href="/trust">Trust</Link> for how the company silos work.
      </p>

      <h2>2. Information we collect</h2>
      <h3>Information you give us</h3>
      <ul>
        <li>Account details: company name, business registration, contact details, names, email addresses, phone numbers, and roles. Payments are processed by Stripe. We do not receive or store full card numbers.</li>
        <li>Business and job data: project files, site addresses, client records, staff and subcontractor details, invoices, estimates, bills, purchase orders, pricing, labour rates, photos, site diaries, checklists, and messages inside the Service.</li>
        <li>Support details: the problem you describe, the ticket, and any temporary support code you generate.</li>
        <li>Website enquiries: name, company, email, phone, team size, and the message you send on a trial or demo form.</li>
        <li>Blog comments: name, email address, and the comment. A comment stays unpublished until it is approved. The email address is not shown on the public page.</li>
      </ul>
      <h3>Location</h3>
      <p>
        If a staff member&apos;s device allows it, the staff web portal may record the device&apos;s location when they
        clock in on that portal. The staff web portal and the staff Android app may record location when checklist items
        are completed. The staff Android app may also use location to fetch local weather for a site diary when the staff
        member ticks Include current weather. This is shown to their employer for job records. Location is only collected
        while the portal or app is in use. Clock-in in the staff Android app does not record location.
      </p>
      <h3>Information collected automatically</h3>
      <ul>
        <li>Usage and diagnostics: device, operating system, browser, IP address, access times, and error logs.</li>
        <li>Website analytics: pages viewed on this marketing site, a rough device type, the referring page, and time on the page. Admin pages are not included in that page-view log.</li>
        <li>Support-session records: when a support session you authorised is active, the Service logs the routes visited, dwell time, and the ticket, so the session can be checked later.</li>
        <li>Audit records: support access and some administration actions are written to an audit log. We keep those logs so they cannot be edited in the normal course of use.</li>
      </ul>

      <h2>3. How we use it</h2>
      <p>We use personal information to:</p>
      <ul>
        <li>Run the Service: store job data, let your team work together, calculate estimates, issue invoices, and run integrations you turn on, such as Xero where your plan includes it.</li>
        <li>Answer a trial or demo request from this website, including email to our office and, for a trial request, a webhook to our own setup workflow.</li>
        <li>Publish an approved blog comment, and moderate comments that are waiting for approval.</li>
        <li>Provide support inside a subscriber workspace when that company has issued a support code for that ticket.</li>
        <li>Keep the Service secure, detect abuse, and meet New Zealand law.</li>
      </ul>
      <p>
        We do not sell, rent, or trade your personal information or your commercial data. Pricing, labour rates,
        margins, and tender figures seen during authorised support are confidential. BuilderBase and its people
        do not use them for commercial advantage.
      </p>

      <h2>4. Support access</h2>
      <p>
        Support access to a subscriber workspace waits on a temporary support code from that company. An owner, admin,
        or manager can generate a 6-digit code and link it to a support ticket. The code expires after 2 hours. During
        the session the product shows a banner with the admin identity, the ticket, and the page being viewed. You can
        end the session from that banner. Each session stores a record: ticket, start and end, pages visited, and
        whether the admin or the user closed it.
      </p>
      <p>
        Platform demo companies used to run and test BuilderBase can be opened without a subscriber support code.
        A subscriber company is not a demo company.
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
        This website uses its own Firebase project for blog posts, comments, website enquiries, and the page-view log.
        The website and the app are served through Vercel.
      </p>
      <p>
        We do not name a single country for every Google or Vercel service. Those providers may process data in the
        regions where their services run. Google Cloud encrypts data in transit and at rest.
      </p>

      <h2>6. Security</h2>
      <ul>
        <li>Data in transit uses TLS.</li>
        <li>Browser API keys are restricted by domain. The app uses Firebase App Check.</li>
        <li>We log administrative access and support sessions, and we keep those logs so they cannot be edited in the normal course of use.</li>
        <li>If a privacy breach is likely to cause serious harm, we will notify the Privacy Commissioner and affected people, or the subscriber responsible for that information, as soon as practicable.</li>
      </ul>

      <h2>7. Who else receives data</h2>
      <ul>
        <li>Google Cloud Platform and Firebase, to host the database, files, authentication, audit records, and staff push notifications.</li>
        <li>Google Gemini, for assistive features inside the product, such as chat, file search, checklists, schedules, and client updates. Those features can send the job, client, or question context needed to answer. The in-app chat can also send the company name, the user&apos;s role, and the plan. Customer business data is not used to train public AI models. People still make the business decisions. This website uses Gemini only in the admin blog tools, for draft writing.</li>
        <li>Google Maps, when a map or address lookup is used in the Service.</li>
        <li>Stripe, to process subscription payments. We do not receive or store full card numbers.</li>
        <li>Gmail (Google), to send email, including trial and demo notices, invitations, and Service messages.</li>
        <li>Xero, only if you connect it. Essential does not include Xero sync. Basic and Professional include Xero sync.</li>
        <li>wttr.in, when the staff weather lookup sends a location or place name to fetch the current weather.</li>
        <li>Vercel, to host the website and the app.</li>
        <li>Google Analytics and Ahrefs, on this website, to understand site use.</li>
        <li>A court, a New Zealand regulator, or another legal duty, including a request under the Commerce Act 1986, when the law requires disclosure.</li>
      </ul>
      <p>People you invite into your own company, including clients you add to the portal, see what your roles allow them to see. They do not see other companies.</p>

      <h2>8. Your rights</h2>
      <p>Under the Privacy Act 2020 you can:</p>
      <ul>
        <li>Ask for access to personal information we hold about you (IPP 6).</li>
        <li>Ask us to correct it if it is wrong (IPP 7).</li>
        <li>Export your company dataset for free, at any time, as JSON and CSV from Company Settings. There is no export fee. If the account is locked, the account owner can still open Company Settings and export.</li>
        <li>Complain to us, or to the Office of the Privacy Commissioner at privacy.org.nz.</li>
      </ul>
      <p>
        We keep customer data after cancellation or lock so you can export it or come back. After you cancel a
        subscription, a cancelled or downgraded plan takes effect at the end of the paid month. If a renewal payment
        fails, there are 5 days of grace, then the account locks, and the data is kept. There are no refunds.
      </p>
      <p>
        If the account owner asks us in writing to delete the company&apos;s data, we will delete it within 30 days,
        apart from records we must keep by law (for example tax records) and backups, which roll off in the normal
        cycle. Individuals can ask for access to or correction of their personal information, and we will pass requests
        about client or staff data to the company that holds it.
      </p>

      <h2>9. This website</h2>
      <p>
        Trial and demo forms on builderbase.co.nz collect the fields you fill in so we can set up an Essential
        trial or book a demo. The trial form can also record the plan, the page you came from, and campaign tags
        in the link. A hidden field is there for bots. Submissions that fill it are discarded and are not emailed.
        We also limit how many form posts one network address can send in a short period.
      </p>
      <p>
        Our website uses Google Analytics, Ahrefs, and our own page-view logging, which stores a random visitor ID
        in your browser, to understand site use. The visitor ID is kept in local storage for 30 days. The page-view
        log records the page, a rough device type, the referring page, and time on the page. Admin pages are not
        included. The analytics summary in the admin dashboard is only available to a signed-in admin. These logs
        are not a customer list.
      </p>

      <h2>10. Changes</h2>
      <p>
        We will update this policy when the product or the law changes. If a change is material, we will tell
        account holders by email or in the app at least 30 days before it takes effect. The date at the top of
        this page is the current version.
      </p>

      <h2>11. Contact</h2>
      <p>Privacy Officer: Corey Brown</p>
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
        . This page is the privacy policy for the website, the Service, and the staff app.
      </p>
    </InfoPage>
  )
}
