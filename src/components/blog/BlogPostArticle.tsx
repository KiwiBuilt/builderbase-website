'use client'

import type { MouseEvent, Ref } from 'react'
import Link from 'next/link'
import type { BlogFaq } from '@/lib/blog'
import { formatNzDate, postModifiedIso, postPublishedIso } from '@/lib/blog'
import { shouldShowToc, type TocHeading } from '@/lib/blog-markdown'

export type BlogArticleFields = {
  title: string
  slug: string
  excerpt: string
  category: string
  author: string
  featuredImage: string
  featuredImageAlt: string
  publishDate: string | null
  publishedAt?: string | null
  updatedAt?: string | null
  createdAt?: string | null
  faqs: BlogFaq[]
  showToc: boolean
  bodyHtml: string
  headings: TocHeading[]
}

function jumpToHeading(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const node = document.getElementById(id)
  if (!node) return
  event.preventDefault()
  node.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function ArticleToc({ headings }: { headings: TocHeading[] }) {
  return (
    <nav aria-label="In this article" className="blog-toc">
      <p className="blog-toc-label">In this article</p>
      <ol className="blog-toc-list">
        {headings.map((heading) => (
          <li key={heading.id} className={heading.level >= 3 ? 'blog-toc-sub' : undefined}>
            <a href={`#${heading.id}`} onClick={(event) => jumpToHeading(event, heading.id)}>
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default function BlogPostArticle(props: BlogArticleFields) {
  const publishedIso = postPublishedIso(props)
  const modifiedIso = postModifiedIso(props)
  const publishedLabel = formatNzDate(publishedIso)
  const updatedLabel = formatNzDate(modifiedIso)
  const showUpdated = Boolean(publishedLabel && updatedLabel && publishedLabel !== updatedLabel)
  const showIndex = shouldShowToc(props.showToc, props.headings)

  return (
    <article className="blog-article">
      {props.featuredImage ? (
        <div className="blog-reading-column blog-article-hero-wrap">
          <img
            src={props.featuredImage}
            alt={props.featuredImageAlt || props.title}
            className="blog-article-hero"
          />
        </div>
      ) : null}
      <div className="blog-reading-column blog-article-wrap">
        <nav className="blog-article-crumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span> / </span>
          <Link href="/blog">Blog</Link>
          <span> / </span>
          <span>{props.title}</span>
        </nav>
        {props.category ? <p className="blog-article-category">{props.category}</p> : null}
        <h1 className="blog-article-title">{props.title}</h1>
        {props.excerpt ? <p className="blog-article-excerpt">{props.excerpt}</p> : null}
        <p className="blog-article-byline">
          <span className="blog-article-author">{props.author}</span>
          {publishedLabel ? (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={publishedIso || undefined}>Published {publishedLabel}</time>
            </>
          ) : null}
          {showUpdated ? (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={modifiedIso || undefined}>Updated {updatedLabel}</time>
            </>
          ) : null}
        </p>
        {showIndex ? <ArticleToc headings={props.headings} /> : null}
        <div className="blog-content" dangerouslySetInnerHTML={{ __html: props.bodyHtml }} />
        {props.faqs.length > 0 ? (
          <section className="blog-faq" id="post-faq">
            <h2>Frequently asked questions</h2>
            {props.faqs.map((faq) => (
              <div key={faq.question} className="blog-faq-item">
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
              </div>
            ))}
          </section>
        ) : null}
      </div>
    </article>
  )
}

export function BlogPreviewBanner({
  message,
  onBack,
  editHref,
  backRef,
}: {
  message: string
  onBack?: () => void
  editHref?: string
  backRef?: Ref<HTMLButtonElement>
}) {
  const action = onBack ? (
    <button type="button" ref={backRef} onClick={onBack} className="blog-preview-banner-action">
      Back to editing
    </button>
  ) : editHref ? (
    <Link href={editHref} className="blog-preview-banner-action">
      Back to editing
    </Link>
  ) : null

  return (
    <div className="blog-preview-banner">
      <div className="blog-reading-column blog-preview-banner-inner">
        <p className="blog-preview-banner-message">{message}</p>
        {action}
      </div>
    </div>
  )
}
