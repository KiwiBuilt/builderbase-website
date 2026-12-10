import type { Metadata } from 'next'
import Link from 'next/link'
import SiteFrame from '@/components/blog/SiteFrame'
import { SITE_NAME } from '@/lib/site'

export const metadata: Metadata = {
  title: `Post not found | ${SITE_NAME}`,
  robots: { index: false, follow: false },
}

export default function BlogPostNotFound() {
  return (
    <SiteFrame>
      <div className="blog-index-hero">
        <div className="container-custom">
          <h1 className="blog-index-title">Blog post not found</h1>
          <p className="blog-index-subtitle">That article is not published.</p>
          <Link href="/blog" className="blog-missing-link">
            Back to all posts
          </Link>
        </div>
      </div>
    </SiteFrame>
  )
}
