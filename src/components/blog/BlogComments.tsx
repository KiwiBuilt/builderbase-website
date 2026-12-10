'use client'

import { useState } from 'react'
import type { PublicComment } from '@/lib/blog'
import { formatNzDate } from '@/lib/blog'

export default function BlogComments({
  blogId,
  initialComments,
}: {
  blogId: string
  initialComments: PublicComment[]
}) {
  const [comments, setComments] = useState(initialComments)
  const [form, setForm] = useState({ name: '', email: '', content: '' })
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blogId, ...form }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Could not save that comment.')
        return
      }
      setForm({ name: '', email: '', content: '' })
      setMessage('Thanks for your comment. It will appear once approved.')
      setComments(initialComments)
    } catch {
      setError('Could not save that comment.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="blog-reading-column blog-comments">
      <h2>Comments ({comments.length})</h2>
      <form onSubmit={onSubmit} className="blog-comment-form">
        <h3>Leave a comment</h3>
        {message ? <p className="blog-comment-status bg-blue-50 text-blue-800">{message}</p> : null}
        {error ? <p className="blog-comment-status bg-red-50 text-red-800">{error}</p> : null}
        <label>
          Name
          <input
            required
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
        </label>
        <label>
          Email
          <input
            required
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          />
        </label>
        <label>
          Comment
          <textarea
            required
            minLength={10}
            value={form.content}
            onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
          />
        </label>
        <button type="submit" disabled={submitting} style={{ backgroundColor: '#EAB308', color: '#111827' }}>
          {submitting ? 'Posting...' : 'Post comment'}
        </button>
      </form>
      <div className="blog-comment-list">
        {comments.length === 0 ? (
          <p>No comments yet. Be the first to comment.</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="blog-comment-card">
              <p className="font-semibold text-gray-900">{comment.name}</p>
              {formatNzDate(comment.createdAt) ? (
                <p className="text-xs text-gray-500">{formatNzDate(comment.createdAt)}</p>
              ) : null}
              <p className="text-sm text-gray-700">{comment.content}</p>
            </div>
          ))
        )}
      </div>
    </section>
  )
}
