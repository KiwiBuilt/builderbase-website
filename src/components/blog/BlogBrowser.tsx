'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BLOG_CATEGORIES } from '@/lib/blog'

export type BlogCard = {
  id: string
  title: string
  slug: string
  excerpt: string
  category: string
  featuredImage: string
  featuredImageAlt: string
  publishedLabel: string | null
  publishedIso: string | null
  readMinutes: number | null
}

const FILTERS = ['All', ...BLOG_CATEGORIES]

function articleLabel(count: number): string {
  return count === 1 ? '1 article' : `${count} articles`
}

export default function BlogBrowser({ posts }: { posts: BlogCard[] }) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const visible = posts.filter((post) => selectedCategory === 'All' || post.category === selectedCategory)
  const layout = visible.length === 1 ? 'blog-grid blog-grid--solo' : visible.length === 2 ? 'blog-grid blog-grid--pair' : 'blog-grid'

  return (
    <div>
      <div className="blog-filters" role="toolbar" aria-label="Filter articles by category">
        {FILTERS.map((category) => {
          const active = selectedCategory === category
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(category)}
              className="blog-filter"
            >
              {category}
            </button>
          )
        })}
      </div>
      <p className="blog-sr" aria-live="polite">
        {posts.length === 0 ? 'No articles yet' : visible.length === 0 ? `No articles in ${selectedCategory}` : articleLabel(visible.length)}
      </p>
      {posts.length === 0 ? (
        <p className="blog-empty">No blog posts yet. Check back soon.</p>
      ) : visible.length === 0 ? (
        <p className="blog-empty">No posts in {selectedCategory} yet.</p>
      ) : (
        <div className={layout}>
          {visible.map((post, index) => (
            <BlogCardView key={post.id} post={post} feature={visible.length === 1 || (visible.length === 2 && index === 0)} />
          ))}
        </div>
      )}
    </div>
  )
}

function BlogCardView({ post, feature }: { post: BlogCard; feature: boolean }) {
  const [failed, setFailed] = useState(false)
  const image = post.featuredImage.trim()
  const showImage = Boolean(image) && !failed
  const titleId = `blog-card-title-${post.id}`

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={feature ? 'blog-card blog-card--feature' : 'blog-card'}
      aria-labelledby={titleId}
    >
      <div className="blog-card-media">
        {showImage ? (
          <img
            src={image}
            alt={post.featuredImageAlt && post.featuredImageAlt !== post.title ? post.featuredImageAlt : ''}
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="blog-card-fallback" aria-hidden="true">
            <span className="blog-card-fallback-brand">Builder Base</span>
          </div>
        )}
      </div>
      <div className="blog-card-body">
        <div className="blog-card-kicker">
          <span className="blog-card-category">{post.category}</span>
          {post.publishedLabel || post.readMinutes != null ? (
            <p className="blog-card-meta">
              {post.publishedLabel ? <time dateTime={post.publishedIso || undefined}>{post.publishedLabel}</time> : null}
              {post.readMinutes != null ? <span>{post.readMinutes} min read</span> : null}
            </p>
          ) : null}
        </div>
        <h2 id={titleId} className="blog-card-title">{post.title}</h2>
        {post.excerpt ? <p className="blog-card-excerpt">{post.excerpt}</p> : null}
        <span className="blog-card-more">
          Read article <span className="blog-card-more-arrow" aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  )
}
