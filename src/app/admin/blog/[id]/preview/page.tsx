import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth/next'
import SiteFrame from '@/components/blog/SiteFrame'
import BlogComments from '@/components/blog/BlogComments'
import BlogPostArticle, { BlogPreviewBanner } from '@/components/blog/BlogPostArticle'
import { authOptions } from '@/lib/auth'
import { isAllowedAdminEmail } from '@/lib/blog-access'
import { describeBlogAdminError, getPostById } from '@/lib/blog-admin'
import { renderArticleBody } from '@/lib/blog-content'
import { listApprovedComments } from '@/lib/blog-public'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export const metadata: Metadata = {
  title: 'Preview post | BUILDER BASE',
  robots: { index: false, follow: false, nocache: true },
}

type Props = { params: Promise<{ id: string }> }

export default async function AdminBlogPreviewPage({ params }: Props) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email || !isAllowedAdminEmail(session.user.email)) {
    redirect('/admin/login')
  }

  const { id } = await params
  let post = null
  try {
    post = await getPostById(id)
  } catch (error) {
    const failure = describeBlogAdminError(error, 'Could not open this preview.')
    return (
      <div style={{ maxWidth: '640px', margin: '80px auto', padding: '24px' }}>
        <h1 style={{ fontSize: '24px', marginBottom: '12px' }}>Could not open this preview</h1>
        <p style={{ color: '#374151', lineHeight: 1.5 }}>{failure.body.error}</p>
        <Link href="/admin/dashboard">Back to dashboard</Link>
      </div>
    )
  }
  if (!post) {
    return (
      <div style={{ maxWidth: '640px', margin: '80px auto', padding: '24px' }}>
        <h1 style={{ fontSize: '24px', marginBottom: '12px' }}>Post not found</h1>
        <p style={{ color: '#374151', lineHeight: 1.5 }}>That post is not in the blog.</p>
        <Link href="/admin/dashboard">Back to dashboard</Link>
      </div>
    )
  }

  const body = renderArticleBody(post.content)
  const comments = await listApprovedComments(post.id)
  const message = post.published
    ? 'Preview — this is the live article layout, visible only in admin.'
    : 'Draft Preview — only signed-in admins can see this. It is not on the public site.'

  return (
    <SiteFrame>
      <BlogPreviewBanner message={message} editHref={`/admin/blog/${post.id}`} />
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
      <BlogComments blogId={post.id} initialComments={comments} />
    </SiteFrame>
  )
}
