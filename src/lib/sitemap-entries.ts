export const STATIC_SITEMAP_PATHS = ['/', '/blog', '/trust', '/about', '/privacy'] as const

export type SitemapChangeFrequency = 'weekly' | 'monthly'

export type SitemapEntry = {
  url: string
  changeFrequency: SitemapChangeFrequency
  priority: number
  lastModified?: Date
}

export function staticSitemapEntries(siteUrl: string): SitemapEntry[] {
  return STATIC_SITEMAP_PATHS.map((path) => ({
    url: path === '/' ? siteUrl : `${siteUrl}${path}`,
    changeFrequency: path === '/' || path === '/blog' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path === '/blog' ? 0.8 : 0.6,
  }))
}

function modifiedDate(value?: string | null): Date | undefined {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export function blogPostSitemapEntries(
  siteUrl: string,
  posts: Array<{ slug: string; modified?: string | null }>
): SitemapEntry[] {
  return posts
    .filter((post) => Boolean(post.slug))
    .map((post) => {
      const lastModified = modifiedDate(post.modified)
      return {
        url: `${siteUrl}/blog/${post.slug}`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
        ...(lastModified ? { lastModified } : {}),
      }
    })
}
