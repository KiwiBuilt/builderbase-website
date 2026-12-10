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
    <nav aria-label="In this article" className="mb-8 rounded-xl border border-yellow-200 bg-yellow-50 px-5 py-4">
      <p className="text-sm font-bold uppercase tracking-wide text-yellow-950">In this article</p>
      <ol className="mt-3 space-y-2">
        {headings.map((heading) => (
          <li key={heading.id} className={heading.level === 3 ? 'pl-4' : undefined}>
            <a
              href={`#${heading.id}`}
              onClick={(event) => jumpToHeading(event, heading.id)}
              className="text-sm text-gray-800 hover:text-yellow-800"
            >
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
    <article className="blog-article bg-white">
      {props.featuredImage ? (
        <img
          src={props.featuredImage}
          alt={props.featuredImageAlt || props.title}
          className="h-72 w-full object-cover md:h-[420px]"
        />
      ) : null}
      <div className="mx-auto w-full max-w-3xl px-4 py-12">
        <nav className="mb-6 text-sm text-gray-500">
          <Link href="/" className="hover:text-gray-900">Home</Link>
          <span> / </span>
          <Link href="/blog" className="hover:text-gray-900">Blog</Link>
          <span> / </span>
          <span>{props.title}</span>
        </nav>
        <p className="mb-3 inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-900">
          {props.category}
        </p>
        <h1 className="text-4xl font-bold text-gray-900">{props.title}</h1>
        {props.excerpt ? <p className="mt-4 text-lg text-gray-600">{props.excerpt}</p> : null}
        <p className="mt-4 text-sm text-gray-500">
          <span>{props.author}</span>
          {publishedLabel ? (
            <>
              <span> · </span>
              <time dateTime={publishedIso || undefined}>Published {publishedLabel}</time>
            </>
          ) : null}
          {showUpdated ? (
            <>
              <span> · </span>
              <time dateTime={modifiedIso || undefined}>Updated {updatedLabel}</time>
            </>
          ) : null}
        </p>
        {showIndex ? <div className="mt-8"><ArticleToc headings={props.headings} /></div> : null}
        <div className="blog-content mt-8" dangerouslySetInnerHTML={{ __html: props.bodyHtml }} />
        {props.faqs.length > 0 ? (
          <section className="mt-12 border-t border-gray-200 pt-8" id="post-faq">
            <h2 className="text-2xl font-bold text-gray-900">Frequently asked questions</h2>
            {props.faqs.map((faq) => (
              <div key={faq.question} className="mt-6">
                <h3 className="text-xl font-semibold text-gray-900">{faq.question}</h3>
                <p className="mt-2 text-gray-700">{faq.answer}</p>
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
  const buttonClass = 'shrink-0 rounded-md bg-gray-900 px-3 py-2 text-sm font-semibold text-white'
  return (
    <div className="border-b border-yellow-300 bg-yellow-100">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <p className="text-sm font-semibold text-yellow-950">{message}</p>
        {onBack ? (
          <button type="button" ref={backRef} onClick={onBack} className={buttonClass}>
            Back to editing
          </button>
        ) : editHref ? (
          <Link href={editHref} className={buttonClass}>
            Back to editing
          </Link>
        ) : null}
      </div>
    </div>
  )
}
