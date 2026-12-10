export const PRICE_CURRENCY_LABEL = 'NZD excl. GST'

export const EXTRA_USER_ADDON_COPY = 'Add extra users anytime at $25/user/month (NZD excl. GST)'

export const FOUNDING_MEMBER_TITLE = 'Founding member pricing'

export const FOUNDING_MEMBER_BODY =
  'Essential is the plan you can start today. Basic and Professional are on the roadmap and are not for sale yet. When you subscribe to Essential, you keep that rate for as long as you stay subscribed.'

export const TRIAL_SETUP_COPY =
  'Full Essential features. We set your trial up within 24 hours. No credit card required.'

export const TRIAL_FAQ_ANSWER =
  'The free trial is the full Essential plan, not the roadmap plans. There is no credit card. Send the form and we set the trial up within 24 hours.'

export const DATA_RETENTION_FAQ_ANSWER =
  'After you cancel, your data stays available for 90 days. You can export your data for free at any time, including during those 90 days.'

export const XERO_FAQ_ANSWER =
  'Xero sync is part of Basic and Professional, which are on the roadmap. Essential does not include Xero sync.'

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
  annualPrice: string
  annualSavings: string
  description: string
  users: number
  usersLabel: string
  activeProjects: string
  features: string[]
  /** Only Essential can be purchased in the live app today. */
  available: boolean
}

export const PLANS: PricingPlan[] = [
  {
    name: 'Essential',
    badge: 'Founding member',
    priceMonthly: 69,
    price: '$69',
    period: '/month',
    annualPrice: '$750',
    annualSavings: 'Save 9% annually',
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
    badge: 'Roadmap',
    priceMonthly: 149,
    price: '$149',
    period: '/month',
    annualPrice: '$1490',
    annualSavings: 'Save 17% annually',
    description: 'Essential features for small teams and independent contractors',
    users: 5,
    usersLabel: '5 users',
    activeProjects: 'Unlimited',
    available: false,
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
    badge: 'Roadmap',
    priceMonthly: 349,
    price: '$349',
    period: '/month',
    annualPrice: '$3490',
    annualSavings: 'Save 17% annually',
    description: 'Full-featured platform for growing construction teams',
    users: 25,
    usersLabel: '25 users',
    activeProjects: 'Unlimited',
    available: false,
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

export const SITE_DESCRIPTION = `Construction management software for NZ builders. Essential is ${essential.price}/month NZD excl. GST, with ${essential.users} users and unlimited projects, and it is available now. Basic (${basic.price}) and Professional (${professional.price}), both NZD excl. GST, are on the roadmap. Free Essential trial, set up within 24 hours, no credit card. ${EXTRA_USER_ADDON_COPY}.`

export const PRICING_FAQ_ANSWER = `Essential is ${essential.price}/month NZD excl. GST and is the plan you can start today. It includes ${essential.usersLabel} and unlimited projects. Basic (${basic.price}/month NZD excl. GST) and Professional (${professional.price}/month NZD excl. GST) are on the roadmap and cannot be purchased yet. ${EXTRA_USER_ADDON_COPY}.`

export function trialPlan(): PricingPlan {
  return PLANS.find((plan) => plan.available) ?? essential
}
