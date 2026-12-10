import type { MetadataRoute } from 'next'
import { listPublishedPosts } from '@/lib/blog-public'
import { postModifiedIso } from '@/lib/blog'
import { blogPostSitemapEntries, staticSitemapEntries } from '@/lib/sitemap-entries'
import { SITE_URL } from '@/lib/site'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = staticSitemapEntries(SITE_URL)
  try {
    const posts = await listPublishedPosts()
    return [
      ...staticPages,
      ...blogPostSitemapEntries(
        SITE_URL,
        posts.map((post) => ({ slug: post.slug, modified: postModifiedIso(post) }))
      ),
    ]
  } catch (error) {
    console.error('Sitemap fell back to static pages:', error)
    return staticPages
  }
}
