import { describeBlogAdminError } from './blog-admin.ts'
import { isAllowedAdminEmail, presentedDraftKey } from './blog-access.ts'
import { FirebaseAdminConfigError } from './firebase-admin.ts'
import { uploadGalleryImage, type GalleryImage } from './gallery-admin.ts'

type UploadRequest = {
  headers: { get(name: string): string | null }
  formData(): Promise<FormData>
}

const noStore = { 'Cache-Control': 'no-store' }

export const BLOG_IMAGE_MAX_BYTES = 8 * 1024 * 1024
export const BLOG_IMAGE_ALT_MAX = 500

const BLOG_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const BLOG_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/

export function normalizeImageContentType(type: string): string {
  return type.split(';')[0]?.trim().toLowerCase() || ''
}

export function blogImageProblem(type: string, size: number): { error: string; code: string } | null {
  const contentType = normalizeImageContentType(type)
  if (!BLOG_IMAGE_TYPES.has(contentType)) {
    return { error: 'Upload a JPEG, PNG, GIF, or WebP image.', code: 'invalid_image_type' }
  }
  if (!Number.isFinite(size) || size <= 0) {
    return { error: 'Choose an image to upload.', code: 'file_missing' }
  }
  if (size > BLOG_IMAGE_MAX_BYTES) {
    return { error: 'Image must be 8MB or smaller.', code: 'image_too_large' }
  }
  return null
}

type SessionUser = { email?: string | null; id?: string | null }

type ImageUpload = {
  name: string
  type: string
  bytes: Buffer
  metadata?: Record<string, string>
}

export type BlogImageUploadOptions = {
  upload?: (file: ImageUpload) => Promise<GalleryImage>
  readSession?: () => Promise<SessionUser | null>
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...noStore },
  })
}

function isUploadedFile(value: unknown): value is File {
  if (!value || typeof value !== 'object') return false
  const file = value as File
  return (
    typeof file.arrayBuffer === 'function' &&
    typeof file.size === 'number' &&
    typeof file.type === 'string' &&
    typeof file.name === 'string'
  )
}

async function readAdminSession(): Promise<SessionUser | null> {
  const { getServerSession } = await import('next-auth/next')
  const { authOptions } = await import('./auth.ts')
  const session = await getServerSession(authOptions)
  if (!session?.user) return null
  return { email: session.user.email, id: session.user.id }
}

function publicImagePath(image: GalleryImage): string | null {
  const path = image.path || (image.name ? `blog-images/${image.name}` : '')
  if (!path.startsWith('blog-images/')) return null
  if (path.includes('..') || path.includes('\\') || path.includes('//')) return null
  const name = path.slice('blog-images/'.length)
  if (!name || name.includes('/')) return null
  return path
}

function optionalText(form: FormData, key: string): { ok: true; value: string } | { ok: false; error: string; code: string } {
  const raw = form.get(key)
  if (raw == null || raw === '') return { ok: true, value: '' }
  if (typeof raw !== 'string') return { ok: false, error: `${key} must be text.`, code: key === 'blogId' ? 'invalid_blog_id' : 'invalid_alt' }
  return { ok: true, value: raw.trim() }
}

export async function uploadBlogImage(request: UploadRequest, options: BlogImageUploadOptions = {}) {
  try {
    const presented = presentedDraftKey(request.headers)
    if (presented.present && !presented.valid) {
      return json({ error: 'Invalid draft API key.' }, 401)
    }

    let actor: 'admin' | 'draft' | 'anonymous' = 'anonymous'
    if (presented.present && presented.valid) {
      actor = 'draft'
    } else {
      const session = await (options.readSession || readAdminSession)()
      if (session && isAllowedAdminEmail(session.email)) actor = 'admin'
      else if (session) return json({ error: 'This account is not allowed to manage posts.' }, 403)
    }
    if (actor === 'anonymous') return json({ error: 'Sign in to upload images.' }, 401)

    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return json({ error: 'Upload the image as multipart form data.', code: 'invalid_upload' }, 400)
    }

    const file = form.get('file')
    if (!isUploadedFile(file)) {
      return json({ error: 'Choose an image to upload.', code: 'file_missing' }, 400)
    }

    const declared = blogImageProblem(file.type, file.size)
    if (declared) return json(declared, 400)
    const contentType = normalizeImageContentType(file.type)

    const alt = optionalText(form, 'alt')
    if (alt.ok === false) return json({ error: alt.error, code: alt.code }, 400)
    if (alt.value.length > BLOG_IMAGE_ALT_MAX) {
      return json({ error: 'alt must be 500 characters or fewer.', code: 'invalid_alt' }, 400)
    }
    const blogId = optionalText(form, 'blogId')
    if (blogId.ok === false) return json({ error: blogId.error, code: blogId.code }, 400)
    if (blogId.value && !BLOG_ID_PATTERN.test(blogId.value)) {
      return json({ error: 'That post id is not valid.', code: 'invalid_blog_id' }, 400)
    }

    const bytes = Buffer.from(await file.arrayBuffer())
    const measured = blogImageProblem(contentType, bytes.length)
    if (measured) return json(measured, 400)

    const metadata: Record<string, string> = {}
    if (alt.value) metadata.alt = alt.value
    if (blogId.value) metadata.blogId = blogId.value

    const image = await (options.upload || uploadGalleryImage)({
      name: file.name || 'image',
      type: contentType,
      bytes,
      metadata: Object.keys(metadata).length ? metadata : undefined,
    })
    const path = publicImagePath(image)
    if (!path || !image.url.startsWith('https://')) {
      return json({ error: 'The uploaded image did not receive a public URL.', code: 'image_url_invalid' }, 500)
    }
    return json({
      url: image.url,
      path,
      contentType,
      size: bytes.length,
    })
  } catch (error) {
    if (error instanceof FirebaseAdminConfigError) {
      return json(
        {
          error:
            'Image uploads need the Firebase Admin service account already used by the gallery. Set FIREBASE_SERVICE_ACCOUNT_JSON, or FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY, plus the storage bucket.',
          code: 'admin_credentials_missing',
        },
        503
      )
    }
    const failure = describeBlogAdminError(error, 'Could not upload the image.')
    return json(failure.body, failure.status)
  }
}
