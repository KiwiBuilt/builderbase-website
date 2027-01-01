export const PRICE_CURRENCY_LABEL = 'NZD excl. GST'

export const EXTRA_USER_ADDON_COPY = 'Add extra users anytime at $25/user/month (NZD excl. GST)'

export const FOUNDING_MEMBER_TITLE = 'Founding member pricing'

export const FOUNDING_MEMBER_BODY =
  'Essential is founding member pricing. When you subscribe to Essential, you keep that rate for as long as you stay subscribed. Basic and Professional are available now.'

export const TRIAL_SETUP_COPY =
  'Full Essential features. We set your trial up within 24 hours. No credit card required.'

export const TRIAL_FAQ_ANSWER =
  'The free trial is the full Essential plan. There is no credit card. Send the form and we set the trial up within 24 hours. To start Basic or Professional, sign up or start a trial in the app at https://app.builderbase.co.nz, then choose the plan in Settings > Plans.'

export const PAID_PLAN_START_COPY =
  'Sign up or start a trial in the app, then choose this plan in Settings > Plans.'

export const DATA_RETENTION_FAQ_ANSWER =
  'We keep your company data after you cancel so you can export it or come back. After you cancel, you keep access until the end of the month you have paid for. You can export your data for free at any time. If the account owner asks us in writing to delete the company data, we will delete it within 30 days, apart from records we must keep by law and backups, which roll off in the normal cycle.'

export const BILLING_FAQ_ANSWER =
  'Paid plans are billed monthly by card. Stripe emails a receipt each month, and invoices can be downloaded in the app.'

export const CANCEL_FAQ_ANSWER =
  'There are no refunds. If you cancel, you keep access until the end of the month you have paid for, and you can resume before then.'

export const PLAN_CHANGE_FAQ_ANSWER =
  'Upgrades take effect straight away and you pay the prorated difference. Your renewal date stays the same. Downgrades take effect at the end of the paid month.'

export const FAILED_PAYMENT_FAQ_ANSWER =
  'If a renewal payment fails, there are 5 days of grace, then the account is locked until payment is updated. The data is kept so the account owner can export it or update payment. The account owner can still export from Company Settings while the account is locked.'

export const XERO_FAQ_ANSWER =
  'Xero sync is part of Basic and Professional. Essential does not include Xero sync.'

export const CLIENT_PORTAL_FAQ_ANSWER =
  'Yes. The client portal is included on Essential. Inviting a client is optional and there is no extra portal fee. When you invite them, they see the project you share.'

export const CREW_SITE_ACCESS_FAQ_ANSWER =
  'The site is mobile-friendly, so crew can open jobs, timesheets, and updates on a phone while they are on site and have a connection. This is not an offline app.'

export type PricingPlan = {
  name: string
  badge?: string
  priceMonthly: number
  price: string
  period: string
  description: string
  users: number
  usersLabel: string
  activeProjects: string
  features: string[]
  available: boolean
}

export const PLANS: PricingPlan[] = [
  {
    name: 'Essential',
    badge: 'Founding member',
    priceMonthly: 69,
    price: '$69',
    period: '/month',
    description: 'Core job costing tools for the work you run today: site diaries, change orders, timesheets, and invoicing.',
    users: 5,
    usersLabel: '5 users',
    activeProjects: 'Unlimited',
    available: true,
    features: [
      'Jobs',
      'Tasks',
      'Files',
      'Financials',
      'Client Portal',
      'Invoicing',
      'Compliance',
      'Time Clock',
    ],
  },
  {
    name: 'Basic',
    badge: 'Available now',
    priceMonthly: 149,
    price: '$149',
    period: '/month',
    description: 'Essential features for small teams and independent contractors',
    users: 5,
    usersLabel: '5 users',
    activeProjects: 'Unlimited',
    available: true,
    features: [
      'Jobs',
      'Tasks',
      'Files',
      'Financials',
      'Client Portal',
      'Invoicing',
      'Basic Reporting',
      'Web Analytics',
      'Lead Forms',
      'Compliance',
      'Messaging',
      'Sales Pipeline',
      'Task Management',
      'Xero sync',
    ],
  },
  {
    name: 'Professional',
    badge: 'Available now',
    priceMonthly: 349,
    price: '$349',
    period: '/month',
    description: 'Full-featured platform for growing construction teams',
    users: 25,
    usersLabel: '25 users',
    activeProjects: 'Unlimited',
    available: true,
    features: [
      'Jobs',
      'Tasks',
      'Files',
      'Financials',
      'Client Portal',
      'Invoicing',
      'Basic Reporting',
      'Web Analytics',
      'Lead Forms',
      'Compliance',
      'Messaging',
      'Sales Pipeline',
      'Staff Management',
      'Home Portal',
      'Leave Management',
      'Purchase Requests',
      'Certificate Tracking',
      'Vehicle Management',
      'Time Clock',
      'Advanced Reporting',
      'Job Map',
      'Past Jobs',
      'Job Schedule',
      'Selections',
      'Toolbox Talks',
      'PC Ps Register',
      'Task Management',
      'Process Checklists',
      'Xero sync',
    ],
  },
]

const [essential, basic, professional] = PLANS

export const SITE_DESCRIPTION = `Construction management software for NZ builders. Essential is ${essential.price}/month NZD excl. GST, with ${essential.users} users and unlimited projects. Basic (${basic.price}) and Professional (${professional.price}), both NZD excl. GST, are available now. Free Essential trial, set up within 24 hours, no credit card. ${EXTRA_USER_ADDON_COPY}.`

export const PRICING_FAQ_ANSWER = `Essential is ${essential.price}/month NZD excl. GST and includes ${essential.usersLabel} and unlimited projects. Basic is ${basic.price}/month NZD excl. GST, with ${basic.usersLabel} and unlimited projects. Professional is ${professional.price}/month NZD excl. GST, with ${professional.usersLabel} and unlimited projects. Basic and Professional are available now. ${EXTRA_USER_ADDON_COPY}.`

export function trialPlan(): PricingPlan {
  return PLANS.find((plan) => plan.name === 'Essential') ?? essential
}

export function isTrialPlan(plan: PricingPlan): boolean {
  return plan.name === trialPlan().name
}
