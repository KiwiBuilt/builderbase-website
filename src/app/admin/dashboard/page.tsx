'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import AnalyticsDashboardEnhanced from '@/components/AnalyticsDashboardEnhanced'

export const dynamic = 'force-dynamic'

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [blogs, setBlogs] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalVisits: 0,
    totalBlogs: 0,
    pendingComments: 0,
    leadCount: 0,
    newLeads: 0,
    leadsUnavailable: false,
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [blogViews, setBlogViews] = useState<Record<string, number>>({})
  const [viewsReady, setViewsReady] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (status === 'unauthenticated' || !session?.user?.email) {
      router.push('/admin/login')
      return
    }
    loadBlogs()
    loadStats()
  }, [status, session?.user?.email, router])

  const loadBlogs = async () => {
    try {
      const res = await fetch('/api/blogs')
      if (res.ok) {
        const data = await res.json()
        setBlogs(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Error loading blogs:', error)
    }
  }

  const deleteBlog = async (blog: { id: string; title?: string }) => {
    const title = blog.title?.trim() || 'this post'
    if (!window.confirm(`Delete "${title}"? This permanently removes the post.`)) return
    setDeletingId(blog.id)
    setDeleteError('')
    try {
      const res = await fetch(`/api/blogs/${encodeURIComponent(blog.id)}`, { method: 'DELETE' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setDeleteError(data.error || 'Could not delete that post.')
        return
      }
      setBlogs((current) => current.filter((item) => item.id !== blog.id))
      setStats((current) => ({ ...current, totalBlogs: Math.max(0, current.totalBlogs - 1) }))
    } catch (error) {
      console.error('Error deleting blog:', error)
      setDeleteError('Could not delete that post.')
    } finally {
      setDeletingId(null)
    }
  }

  const loadStats = async () => {
    try {
      const [blogsRes, commentsRes, leadsRes, analyticsRes] = await Promise.all([
        fetch('/api/blogs'),
        fetch('/api/comments?pending=true'),
        fetch('/api/leads?summary=1', { cache: 'no-store' }),
        fetch('/api/analytics?days=365', { cache: 'no-store' }),
      ])

      let totalBlogs = 0
      let pendingComments = 0
      if (blogsRes.ok && commentsRes.ok) {
        const blogs = await blogsRes.json()
        const comments = await commentsRes.json()
        totalBlogs = Array.isArray(blogs) ? blogs.length : 0
        pendingComments = Array.isArray(comments) ? comments.length : 0
      }

      let leadCount = 0
      let newLeads = 0
      let leadsUnavailable = true
      if (leadsRes.ok) {
        const payload = await leadsRes.json()
        if (payload && typeof payload.total === 'number') {
          leadCount = payload.total
          newLeads = typeof payload.byStatus?.new === 'number' ? payload.byStatus.new : 0
          leadsUnavailable = false
        }
      }

      if (analyticsRes.ok) {
        const analytics = await analyticsRes.json().catch(() => null)
        const raw = analytics?.blogViews
        const counts: Record<string, number> = {}
        if (raw && typeof raw === 'object') {
          for (const [id, count] of Object.entries(raw as Record<string, unknown>)) {
            if (typeof count === 'number' && Number.isFinite(count)) counts[id] = count
          }
        }
        setBlogViews(counts)
        setViewsReady(true)
      } else {
        setViewsReady(false)
      }

      setStats({
        totalVisits: 0,
        totalBlogs,
        pendingComments,
        leadCount,
        newLeads,
        leadsUnavailable,
      })
    } catch (error) {
      console.error('Error loading stats:', error)
      setStats((current) => ({ ...current, leadsUnavailable: true }))
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          backgroundColor: '#F9FAFB',
        }}
      >
        <p style={{ fontSize: '16px', color: '#6B7280' }}>Loading...</p>
      </div>
    )
  }

  if (status === 'unauthenticated' || !session?.user?.email) {
    return null
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F9FAFB', padding: '32px 16px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#111827', marginBottom: '4px' }}>
              Admin Dashboard
            </h1>
            <p style={{ fontSize: '16px', color: '#6B7280' }}>Welcome back, {session?.user?.name}</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Link
              href="/admin/leads"
              style={{
                padding: '10px 16px',
                backgroundColor: '#FFFBEB',
                color: '#111827',
                fontSize: '14px',
                fontWeight: 600,
                border: '1px solid #EAB308',
                borderRadius: '6px',
                cursor: 'pointer',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              Leads
            </Link>
            <Link
              href="/admin/gallery"
              style={{
                padding: '10px 16px',
                backgroundColor: '#F3F4F6',
                color: '#111827',
                fontSize: '14px',
                fontWeight: 600,
                border: '1px solid #D1D5DB',
                borderRadius: '6px',
                cursor: 'pointer',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              🖼️ Gallery
            </Link>
            <Link
              href="/admin/settings"
              style={{
                padding: '10px 16px',
                backgroundColor: '#F3F4F6',
                color: '#111827',
                fontSize: '14px',
                fontWeight: 600,
                border: '1px solid #D1D5DB',
                borderRadius: '6px',
                cursor: 'pointer',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              ⚙️ AI Settings
            </Link>
            <Link
              href="/admin/blog/new"
              style={{
                padding: '10px 16px',
                backgroundColor: '#EAB308',
                color: '#111827',
                fontSize: '14px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              + New Blog
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '2px solid #E5E7EB' }}>
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'analytics', label: '📊 Site Stats & Analytics' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 24px',
                fontSize: '16px',
                fontWeight: '600',
                border: 'none',
                borderBottom: activeTab === tab.id ? '3px solid #EAB308' : 'none',
                backgroundColor: 'transparent',
                color: activeTab === tab.id ? '#EAB308' : '#6B7280',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Stats */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px',
                marginBottom: '32px',
              }}
            >
              {[
                {
                  label: 'Website Leads',
                  value: stats.leadsUnavailable ? 'Setup' : stats.leadCount,
                  detail: stats.leadsUnavailable
                    ? 'Server credentials needed'
                    : stats.leadCount === 0
                      ? 'No leads yet'
                      : `${stats.newLeads} new`,
                  color: '#EAB308',
                  href: '/admin/leads',
                },
                { label: 'Total Blog Posts', value: stats.totalBlogs, color: '#3B82F6' },
                {
                  label: 'Pending Comments',
                  value: stats.pendingComments,
                  detail: 'Review, approve, or delete',
                  color: '#F59E0B',
                  href: '/admin/comments',
                },
                { label: 'Visitor Tracking', value: 'Active', color: '#10B981' },
              ].map((stat) => {
                const card = (
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      padding: '24px',
                      borderRadius: '12px',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                      height: '100%',
                      boxSizing: 'border-box',
                    }}
                  >
                    <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '8px' }}>{stat.label}</p>
                    <div
                      style={{
                        fontSize: '32px',
                        fontWeight: 'bold',
                        color: stat.color,
                      }}
                    >
                      {stat.value}
                    </div>
                    {'detail' in stat && stat.detail ? (
                      <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '8px' }}>{stat.detail}</p>
                    ) : null}
                  </div>
                )
                return 'href' in stat && stat.href ? (
                  <Link
                    key={stat.label}
                    href={stat.href}
                    style={{ textDecoration: 'none', color: 'inherit', display: 'block', height: '100%' }}
                  >
                    {card}
                  </Link>
                ) : (
                  <div key={stat.label} style={{ height: '100%' }}>
                    {card}
                  </div>
                )
              })}
            </div>

            {/* Blog List */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                overflow: 'hidden',
              }}
            >
              <div style={{ padding: '24px', borderBottom: '1px solid #E5E7EB' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#111827' }}>Recent Blog Posts</h2>
                {deleteError ? (
                  <p style={{ marginTop: '8px', color: '#991B1B', fontSize: '14px' }} role="alert">
                    {deleteError}
                  </p>
                ) : null}
              </div>

                {blogs.length === 0 ? (
                <p style={{ padding: '24px', color: '#6B7280' }}>No blog posts yet. Create one to get started!</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                      <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#111827' }}>
                        Title
                      </th>
                      <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#111827' }}>
                        Author
                      </th>
                      <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#111827' }}>
                        Created
                      </th>
                      <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#111827' }}>
                        Status
                      </th>
                      <th
                        style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: '#111827' }}
                        title="Post views recorded over the last 365 days"
                      >
                        Views
                      </th>
                      <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#111827' }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {blogs.map((blog) => (
                      <tr key={blog.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                        <td style={{ padding: '16px', color: '#111827' }}>{blog.title}</td>
                        <td style={{ padding: '16px', color: '#6B7280' }}>{blog.author || '—'}</td>
                        <td style={{ padding: '16px', color: '#6B7280' }}>
                          {typeof blog.createdAt === 'string' && !Number.isNaN(new Date(blog.createdAt).getTime())
                            ? new Date(blog.createdAt).toLocaleDateString('en-NZ')
                            : '—'}
                        </td>
                        <td style={{ padding: '16px' }}>
                          <span
                            style={{
                              padding: '4px 12px',
                              backgroundColor: blog.published ? '#D1E7DD' : '#FFF3CD',
                              color: blog.published ? '#0B5313' : '#664D03',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 600,
                            }}
                          >
                            {blog.published ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td style={{ padding: '16px', textAlign: 'right', color: '#111827', fontVariantNumeric: 'tabular-nums' }}>
                          {viewsReady ? (blogViews[blog.id] || 0).toLocaleString('en-NZ') : '—'}
                        </td>
                        <td style={{ padding: '16px', textAlign: 'center' }}>
                          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
                            <Link
                              href={`/admin/blog/${blog.id}/preview`}
                              style={{
                                color: '#A16207',
                                textDecoration: 'none',
                                fontSize: '14px',
                                fontWeight: '600',
                              }}
                            >
                              View
                            </Link>
                            <Link
                              href={`/admin/blog/${blog.id}`}
                              style={{
                                color: '#3B82F6',
                                textDecoration: 'none',
                                fontSize: '14px',
                                fontWeight: '600',
                              }}
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => deleteBlog(blog)}
                              disabled={deletingId === blog.id}
                              style={{
                                color: '#991B1B',
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: deletingId === blog.id ? 'wait' : 'pointer',
                              }}
                            >
                              {deletingId === blog.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && <AnalyticsDashboardEnhanced />}
      </div>
    </div>
  )
}
