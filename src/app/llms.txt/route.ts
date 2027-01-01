import { PLANS, EXTRA_USER_ADDON_COPY, SITE_DESCRIPTION } from '@/lib/pricing'
import { listPublishedPosts } from '@/lib/blog-public'
import { SITE_URL } from '@/lib/site'

export const revalidate = 3600

export async function GET() {
  const posts = await listPublishedPosts()
  const lines = [
    '# BUILDER BASE',
    '',
    '> Construction management software built for New Zealand builders. The marketing site is https://www.builderbase.co.nz. The app is https://app.builderbase.co.nz.',
    '',
    SITE_DESCRIPTION,
    '',
    '## Product',
    '- Builderbase: The digital backbone of your build.',
    '- Made for New Zealand builders by Kiwi Built.',
    '- Built by Corey Brown, a Registered Master Builder in Lower Hutt. Kiwi Built uses BuilderBase on its own residential jobs.',
    '- Contact: office@builderbase.co.nz',
    `- ${EXTRA_USER_ADDON_COPY}.`,
    '- Free Essential trial. Set up within 24 hours. No credit card required.',
    '- Prices are NZD and exclude GST.',
    '- Paid plans are billed monthly by card. Stripe emails a receipt each month, and invoices can be downloaded in the app.',
    '- There are no refunds. If you cancel, you keep access until the end of the month you have paid for, and you can resume before then.',
    '- Upgrades take effect straight away and you pay the prorated difference. Your renewal date stays the same. Downgrades take effect at the end of the paid month.',
    '- If a renewal payment fails there are 5 days of grace, then the account is locked until payment is updated. The data is kept so the account owner can export it or update payment.',
    '- Client portal is included on Essential. Xero sync is on Basic and Professional.',
    '- We keep company data after cancellation so you can export it or come back. After cancellation, access continues until the end of the paid month. Company data can be exported for free at any time as JSON and CSV. If the account owner asks in writing to delete the company data, we will delete it within 30 days, apart from records we must keep by law and backups, which roll off in the normal cycle.',
    '- To start Basic or Professional, sign up or start a trial at https://app.builderbase.co.nz, then choose the plan in Settings > Plans.',
    '',
    '## Plans',
    ...PLANS.map((plan) =>
      `- ${plan.name}: ${plan.price}/month NZD excl. GST. ${plan.usersLabel}. ${plan.activeProjects} active projects. Available now. ${plan.description} Includes: ${plan.features.join(', ')}.`
    ),
    '',
    '## Pages',
    `- Home: ${SITE_URL}/`,
    `- Blog: ${SITE_URL}/blog`,
    `- Pricing: ${SITE_URL}/#pricing`,
    `- Features: ${SITE_URL}/#features`,
    `- Trust: ${SITE_URL}/trust`,
    `- About: ${SITE_URL}/about`,
    `- Privacy: ${SITE_URL}/privacy`,
    `- Sign in: https://app.builderbase.co.nz`,
    `- Terms: https://app.builderbase.co.nz/terms`,
    '',
    '## Published articles',
    ...(posts.length
      ? posts.map((post) => {
          const summary = post.metaDescription || post.excerpt
          return `- [${post.title}](${SITE_URL}/blog/${post.slug})${summary ? `: ${summary}` : ''}`
        })
      : ['- No published articles yet.']),
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  })
}
