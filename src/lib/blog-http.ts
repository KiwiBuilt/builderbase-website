import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from './auth'
import { deletePost, describeBlogAdminError, getPostById, listAllPosts, savePost } from './blog-admin'
import { listPublishedPosts } from './blog-public'
import { revalidateBlogPaths } from './blog-revalidate'
import {
  adminPublishingDecision,
  deletionAllowed,
  draftKeyDecision,
  isAllowedAdminEmail,
  mergeBlogWriteBody,
  presentedDraftKey,
  withBlogStatus,
} from './blog-access'

const noStore = { 'Cache-Control': 'no-store' }

export function blogJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: noStore })
}

type BlogActor =
  | { actor: 'admin'; userId: string | null }
  | { actor: 'draft' }
  | { actor: 'anonymous' }
  | { actor: 'rejected'; response: NextResponse }

async function blogActor(request: NextRequest): Promise<BlogActor> {
  try {
    return await resolveBlogActor(request)
  } catch (error) {
    const failure = describeBlogAdminError(error, 'Could not check the blog session.')
    return { actor: 'rejected', response: blogJson(failure.body, failure.status) }
  }
}

async function resolveBlogActor(request: NextRequest): Promise<BlogActor> {
  const presented = presentedDraftKey(request.headers)
  if (presented.present) {
    if (!presented.valid) return { actor: 'rejected', response: blogJson({ error: 'Invalid draft API key.' }, 401) }
    return { actor: 'draft' }
  }
  const session = await getServerSession(authOptions)
  if (session?.user && isAllowedAdminEmail(session.user.email)) {
    return { actor: 'admin', userId: session.user.id ?? null }
  }
  if (session?.user) {
    return {
      actor: 'rejected',
      response: blogJson({ error: 'This account is not allowed to manage posts.' }, 403),
    }
  }
  return { actor: 'anonymous' }
}

function readJsonObject(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  return body as Record<string, unknown>
}

export async function readBlogs(request: NextRequest, pathId?: string) {
  const actor = await blogActor(request)
  if (actor.actor === 'rejected') return actor.response
  const id = pathId || request.nextUrl.searchParams.get('id') || ''
  try {
    if (actor.actor === 'admin' || actor.actor === 'draft') {
      if (id) {
        const post = await getPostById(id)
        if (!post) return blogJson({ error: 'Blog not found' }, 404)
        return blogJson(withBlogStatus(post))
      }
      const posts = await listAllPosts()
      return blogJson(posts.map((post) => withBlogStatus(post)))
    }
    const posts = await listPublishedPosts()
    if (id) {
      const post = posts.find((entry) => entry.id === id) ?? null
      if (!post) return blogJson({ error: 'Blog not found' }, 404)
      return blogJson(withBlogStatus(post))
    }
    return blogJson(posts.map((post) => withBlogStatus(post)))
  } catch (error) {
    const failure = describeBlogAdminError(error)
    return blogJson(failure.body, failure.status)
  }
}

export async function writeBlog(
  request: NextRequest,
  mode: 'create' | 'replace' | 'patch',
  pathId?: string
) {
  const actor = await blogActor(request)
  if (actor.actor === 'rejected') return actor.response
  if (actor.actor === 'anonymous') return blogJson({ error: 'Sign in to manage posts.' }, 401)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return blogJson({ error: 'Post details are missing.' }, 400)
  }
  const record = readJsonObject(body)
  if (!record) return blogJson({ error: 'Post details are missing.' }, 400)

  let id = ''
  if (mode === 'patch') {
    id = pathId || ''
    if (!id) return blogJson({ error: 'Blog ID required' }, 400)
    if (typeof record.id === 'string' && record.id && record.id !== id) {
      return blogJson({ error: 'The post id in the body does not match the URL.' }, 400)
    }
  } else if (mode === 'replace') {
    id = typeof record.id === 'string' ? record.id : ''
    if (!id) return blogJson({ error: 'Blog ID required' }, 400)
  }

  if (actor.actor === 'draft') {
    const decision = draftKeyDecision({ body: record, existingPublished: false })
    if (decision.ok === false) {
      return blogJson({ error: decision.error, code: decision.code }, decision.status)
    }
  }

  try {
    const existing = id ? await getPostById(id) : null
    if (id && !existing) return blogJson({ error: 'That post could not be found.' }, 404)
    const writeBody = existing && mode === 'patch' ? mergeBlogWriteBody(existing, record) : record

    if (actor.actor === 'draft') {
      const { post, previousSlug } = await savePost({
        id: id || undefined,
        authorId: null,
        body: writeBody,
        publishing: false,
        draftOnly: true,
      })
      revalidateBlogPaths([previousSlug, post.slug])
      return blogJson({ id: post.id, success: true, post: withBlogStatus(post) })
    }

    const publishing = adminPublishingDecision(record, mode === 'patch' ? existing?.published === true : false)
    if (publishing.ok === false) return blogJson({ error: publishing.error }, 400)
    const { post, previousSlug } = await savePost({
      id: id || undefined,
      authorId: actor.userId,
      body: writeBody,
      publishing: publishing.publishing,
    })
    revalidateBlogPaths([previousSlug, post.slug])
    return blogJson({ id: post.id, success: true, post: withBlogStatus(post) })
  } catch (error) {
    const failure = describeBlogAdminError(error)
    return blogJson(failure.body, failure.status)
  }
}

export async function removeBlog(request: NextRequest, pathId?: string) {
  const actor = await blogActor(request)
  if (actor.actor === 'rejected') return actor.response
  const allowed = deletionAllowed(actor.actor)
  if (allowed.ok === false) {
    return blogJson(
      { error: allowed.error, ...(allowed.code ? { code: allowed.code } : {}) },
      allowed.status
    )
  }
  const id = pathId || request.nextUrl.searchParams.get('id') || ''
  if (!id) return blogJson({ error: 'Blog ID required' }, 400)
  try {
    const slug = await deletePost(id)
    revalidateBlogPaths([slug])
    return blogJson({ success: true })
  } catch (error) {
    const failure = describeBlogAdminError(error)
    return blogJson(failure.body, failure.status)
  }
}
