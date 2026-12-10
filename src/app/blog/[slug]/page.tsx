import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import SiteFrame from '@/components/blog/SiteFrame'
import BlogComments from '@/components/blog/BlogComments'
import BlogPostArticle from '@/components/blog/BlogPostArticle'
import BlogPostCta from '@/components/blog/BlogPostCta'
import BlogViewTracker from '@/components/blog/BlogViewTracker'
import { getPublishedPostBySlug, listApprovedComments, listPublishedPosts } from '@/lib/blog-public'
import {
  buildBlogPosting,
  buildBreadcrumbList,
  buildFaqPage,
  buildPostMetadata,
  jsonLd,
} from '@/lib/blog'
import { renderArticleBody } from '@/lib/blog-content'
import { SITE_NAME } from '@/lib/site'

export const revalidate = 3600
export const dynamicParams = true

type Props = { params: Promise<{ slug: string }> }

function readableSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)
}

export async function generateStaticParams() {
  const posts = await listPublishedPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  if (!readableSlug(slug)) return { title: `Not found | ${SITE_NAME}`, robots: { index: false, follow: false } }
  const post = await getPublishedPostBySlug(slug)
  if (!post) return { title: `Not found | ${SITE_NAME}`, robots: { index: false, follow: false } }
  return buildPostMetadata(post)
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  if (!readableSlug(slug)) notFound()
  const post = await getPublishedPostBySlug(slug)
  if (!post) notFound()

  const comments = await listApprovedComments(post.id)
  const faqs = buildFaqPage(post.faqs)
  const schema = [
    buildBlogPosting(post),
    buildBreadcrumbList([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: post.title, path: `/blog/${post.slug}` },
    ]),
    ...(faqs ? [faqs] : []),
  ]
  const body = renderArticleBody(post.content)

  return (
    <SiteFrame>
      <BlogViewTracker slug={post.slug} blogId={post.id} />
      <BlogPostArticle
        title={post.title}
        slug={post.slug}
        excerpt={post.excerpt}
        category={post.category}
        author={post.author}
        featuredImage={post.featuredImage}
        featuredImageAlt={post.featuredImageAlt}
        publishDate={post.publishDate}
        publishedAt={post.publishedAt}
        updatedAt={post.updatedAt}
        createdAt={post.createdAt}
        faqs={post.faqs}
        showToc={post.showToc}
        bodyHtml={body.html}
        headings={body.headings}
      />
      <div className="blog-reading-column blog-post-cta-wrap">
        <BlogPostCta />
      </div>
      <BlogComments blogId={post.id} initialComments={comments} />
      {schema.map((entry) => (
        <script
          key={String((entry as { '@type'?: string })['@type'])}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(entry) }}
        />
      ))}
    </SiteFrame>
  )
}
