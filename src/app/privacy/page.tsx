import type { Metadata } from 'next'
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
    <InfoPage kicker="Privacy Act 2020" title="Privacy Policy" lede="Last updated: 2 January 2027">
      <h2>1. Who we are</h2>
      <p>
        This is the privacy policy for BuilderBase, the construction management service at app.builderbase.co.nz, and for
        the website at builderbase.co.nz. BuilderBase is operated by Corey Brown, Lower Hutt, New Zealand. In this policy,
        &quot;we&quot;, &quot;our&quot; and &quot;us&quot; mean BuilderBase.
      </p>
      <p>
        This policy follows the New Zealand Privacy Act 2020, including the Information Privacy Principles. Where the GDPR
        applies to a person, we also meet those duties.
      </p>
      <p>
        For account, billing and website enquiry information, BuilderBase decides how personal information is handled. For
        information a subscriber enters about its clients, staff and subcontractors, the subscriber is responsible under the
        Privacy Act 2020, and BuilderBase holds and processes it only to provide the Service. If a client or staff member
        contacts us about their information, we will refer them to the subscriber and help the subscriber respond.
      </p>

      <h2>2. Information we collect</h2>
      <h3>2.1 Information you give us</h3>
      <ul>
        <li>
          <strong>Account information:</strong> company name, business registration, contact details, user names, email
          addresses, phone numbers, and role and permission settings. Payments are processed by Stripe. We do not receive or
          store full card numbers. We may store limited billing details from Stripe, such as the last four digits of a card.
        </li>
        <li>
          <strong>Business and job data:</strong> project files, addresses, client records, staff details, subcontractor
          information, financial records (invoices, estimates, bills, purchase orders, pricing, labour rates), photos, site
          diaries, checklists, and messages in the Service.
        </li>
        <li>
          <strong>Support information:</strong> the problem you describe, the support ticket, and any temporary support code
          you generate.
        </li>
        <li>
          <strong>Website enquiries:</strong> name, company, email, phone, team size, and the message or demo details you
          send on a trial or demo form on builderbase.co.nz.
        </li>
      </ul>
      <h3>2.2 Location</h3>
      <p>
        If a staff member&apos;s device allows it, the staff portal may record the device&apos;s location when they clock in
        or complete checklist items. That location is shown to their employer for job records. Location is collected while
        the staff portal is in use for those actions. Site diary weather, when included, uses the job address rather than a
        live device location in the staff portal.
      </p>
      <h3>2.3 Information collected automatically</h3>
      <ul>
        <li>
          <strong>Usage and diagnostic data:</strong> device type, operating system, browser, IP address, access times, and
          error logs.
        </li>
        <li>
          <strong>Support session records:</strong> when a support session you authorised is active, the Service logs the
          pages visited, time on those pages, and the ticket, so the session has an audit trail.
        </li>
        <li>
          <strong>Audit logs:</strong> we log administrative access and support sessions, and we keep those logs so they
          cannot be edited in the normal course of use. Google Cloud Audit Logs and Firestore audit records are used for
          this.
        </li>
        <li>
          <strong>App analytics:</strong> the BuilderBase app loads Ahrefs analytics.
        </li>
      </ul>

      <h2>3. How we use information</h2>
      <p>We use personal information to:</p>
      <ul>
        <li>
          Run the Service: store job data, let a team work together, calculate estimates, issue invoices, and run
          integrations a subscriber turns on, such as Xero.
        </li>
        <li>Answer a trial or demo request from the website.</li>
        <li>Provide support, including a support session when a company has issued a support code.</li>
        <li>Keep the Service secure, detect abuse, and meet New Zealand law.</li>
        <li>
          Power assistive AI features. Those features send the content needed for the request to Google Gemini. That can
          include job details, files, checklist content, coaching notes, a staff member&apos;s name, and chat messages.
        </li>
      </ul>
      <p>
        We do not sell, rent, or trade personal information or commercial business data. Pricing, labour rates, margins, and
        tender figures seen during authorised support are confidential. BuilderBase and its people do not use them for
        commercial advantage.
      </p>

      <h2>4. Support access</h2>
      <p>
        Support staff enter a subscriber workspace through a support session. A session needs a temporary support code from
        that company, linked to a support ticket. During the session the product shows a banner with the admin identity, the
        ticket, and the page being viewed. Anyone in the company can end the session from that banner. Each session stores a
        record of the ticket, start and end times, pages visited, and whether the admin or the user closed it.
      </p>
      <p>
        We log administrative access and support sessions, and we keep those logs so they cannot be edited in the normal
        course of use. If BuilderBase or its operators have a direct commercial interest in the same project or tender,
        support will not log into the account for that item.
      </p>

      <h2>5. Where data is stored</h2>
      <p>
        The Service uses Google Cloud Platform and Firebase for the database, files, and sign-in. App Check helps block
        scripted abuse of the APIs. The web app is hosted on Vercel in Sydney, Australia. Google and our other providers may
        process information in the countries where they operate their services.
      </p>
      <p>
        We keep customer data after cancellation or lock so you can export it or come back. If the account owner asks us in
        writing to delete the company&apos;s data, we will delete it within 30 days, apart from records we must keep by law
        (for example tax records) and backups, which roll off in the normal cycle.
      </p>

      <h2>6. Security and breaches</h2>
      <ul>
        <li>Data in transit uses TLS. Data at rest in Firebase and Google Cloud uses AES-256 encryption.</li>
        <li>Browser API keys are restricted by domain and protected with Firebase App Check.</li>
        <li>
          If a privacy breach is likely to cause serious harm, we will notify the Privacy Commissioner and affected people,
          or the subscriber responsible for that information, as soon as practicable.
        </li>
      </ul>

      <h2>7. Who else receives information</h2>
      <p>We share information with service providers only as needed to operate BuilderBase and the website:</p>
      <ul>
        <li>
          <strong>Google Cloud Platform and Firebase:</strong> hosting, database, file storage, authentication, and audit
          logging.
        </li>
        <li>
          <strong>Vercel:</strong> hosting for the web app and the website.
        </li>
        <li>
          <strong>Google Gemini:</strong> assistive features in the product. Customer business data is not used by
          BuilderBase to train public AI models. People still make the business decisions.
        </li>
        <li>
          <strong>Stripe:</strong> subscription payments. We do not receive or store full card numbers.
        </li>
        <li>
          <strong>Gmail (Google):</strong> we send email through Gmail. Some Cloud Function emails are sent through
          SendGrid.
        </li>
        <li>
          <strong>Xero:</strong> only if a subscriber connects it.
        </li>
        <li>
          <strong>Google Maps:</strong> address lookup and maps in the Service.
        </li>
        <li>
          <strong>wttr.in:</strong> weather for a job address when weather is included on a site diary.
        </li>
        <li>
          <strong>Ahrefs:</strong> analytics on the app and the website.
        </li>
        <li>
          <strong>Google Analytics:</strong> analytics on the website at builderbase.co.nz.
        </li>
      </ul>
      <p>
        We may also disclose information if New Zealand law, a court order, or a regulator requires it. People invited into
        a company, including clients on the portal, see what that company&apos;s roles allow. They do not see other
        companies.
      </p>

      <h2>8. Your rights</h2>
      <p>
        Under the Privacy Act 2020 you can ask for access to personal information, and ask for it to be corrected if it is
        wrong. Individuals can ask for access to or correction of their personal information, and we will pass requests about
        client or staff data to the company that holds it.
      </p>
      <ul>
        <li>
          <strong>Export:</strong> a subscriber can export the company dataset in JSON and CSV at no charge from Company
          Settings, then Export Data. After cancellation or lock, the account owner can still open Company Settings and
          export.
        </li>
        <li>
          <strong>Deletion:</strong> we keep customer data after cancellation or lock so you can export it or come back. If
          the account owner asks us in writing to delete the company&apos;s data, we will delete it within 30 days, apart
          from records we must keep by law (for example tax records) and backups, which roll off in the normal cycle.
        </li>
        <li>
          <strong>Complaints:</strong> you can complain to us, or to the Office of the Privacy Commissioner at{' '}
          <a href="https://www.privacy.org.nz/" target="_blank" rel="noopener noreferrer">
            privacy.org.nz
          </a>
          .
        </li>
      </ul>

      <h2>9. This website</h2>
      <p>
        Trial and demo forms on builderbase.co.nz collect the fields you fill in so we can set up an Essential trial or book
        a demo. Those fields are name, company, email, phone, team size, and your message or demo details. A hidden field is
        there for bots. Submissions that fill it are discarded. We also limit how many form posts one network address can
        send in a short period.
      </p>
      <p>
        Our website uses Google Analytics, Ahrefs and our own page-view logging, which stores a random visitor ID in your
        browser, to understand site use. The visitor ID is kept in localStorage for 30 days. Admin pages on the website are
        not included in that page-view log. These analytics are not a customer list.
      </p>
      <p>Website enquiry emails go to our office. This page is the privacy policy for both the website and the Service.</p>

      <h2>10. Changes</h2>
      <p>
        We may update this policy when the product or the law changes. If a change is material, we will tell account holders
        by email or in the app at least 30 days before it takes effect. The date at the top of this page is the current
        version.
      </p>

      <h2>11. Contact</h2>
      <p>For privacy questions, or to ask for access, correction, export, or deletion, contact our privacy officer:</p>
      <p>
        <strong>Corey Brown, Privacy Officer</strong>
      </p>
      <ul>
        <li>
          Email: <a href="mailto:privacy@builderbase.co.nz">privacy@builderbase.co.nz</a>
        </li>
        <li>
          Support: <a href="mailto:support@builderbase.co.nz">support@builderbase.co.nz</a>
        </li>
        <li>
          Website: <a href="mailto:office@builderbase.co.nz">office@builderbase.co.nz</a>
        </li>
      </ul>
    </InfoPage>
  )
}
