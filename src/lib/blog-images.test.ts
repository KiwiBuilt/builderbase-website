import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { afterEach, describe, it } from 'node:test'
import { deletionAllowed, draftKeyDecision } from './blog-access.ts'
import { FirebaseAdminConfigError } from './firebase-admin.ts'
import {
  BLOG_IMAGE_MAX_BYTES,
  blogImageProblem,
  normalizeImageContentType,
  uploadBlogImage,
} from './blog-image-http.ts'
import { galleryDownloadUrl, galleryObjectMetadata } from './gallery-admin.ts'

const previousDraftKey = process.env.BLOG_DRAFT_API_KEY
const previousAllow = process.env.ADMIN_ALLOWED_EMAILS

afterEach(() => {
  if (previousDraftKey === undefined) delete process.env.BLOG_DRAFT_API_KEY
  else process.env.BLOG_DRAFT_API_KEY = previousDraftKey
  if (previousAllow === undefined) delete process.env.ADMIN_ALLOWED_EMAILS
  else process.env.ADMIN_ALLOWED_EMAILS = previousAllow
})

const PUBLIC_URL =
  'https://firebasestorage.googleapis.com/v0/b/builderbase.appspot.com/o/blog-images%2Fcover.jpg?alt=media&token=public-token'

function jpeg(name = 'cover.jpg', bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), type = 'image/jpeg') {
  return new File([bytes], name, { type })
}

function imageRequest(headers: Record<string, string>, fields: { file?: File; alt?: string; blogId?: string; extra?: Record<string, string> } = {}) {
  const form = new FormData()
  if (fields.file) form.append('file', fields.file)
  if (fields.alt !== undefined) form.append('alt', fields.alt)
  if (fields.blogId !== undefined) form.append('blogId', fields.blogId)
  for (const [key, value] of Object.entries(fields.extra || {})) form.append(key, value)
  return new Request('https://www.builderbase.co.nz/api/blogs/images', {
    method: 'POST',
    headers,
    body: form,
  })
}

type UploadCall = { name: string; type: string; bytes: Buffer; metadata?: Record<string, string> }

function fakeUpload(calls: UploadCall[]) {
  return async (file: UploadCall) => {
    calls.push(file)
    return {
      name: '1700000000000-abcd1234-cover.jpg',
      path: 'blog-images/1700000000000-abcd1234-cover.jpg',
      url: PUBLIC_URL,
    }
  }
}

describe('blog draft image upload', () => {
  it('accepts the draft key and returns a public gallery URL', async () => {
    process.env.BLOG_DRAFT_API_KEY = 'weekly-draft-secret'
    const calls: UploadCall[] = []
    let sessionReads = 0
    const response = await uploadBlogImage(
      imageRequest(
        { authorization: 'Bearer weekly-draft-secret' },
        { file: jpeg(), alt: '  Site diary cover  ', blogId: 'draft_15' }
      ),
      {
        upload: fakeUpload(calls),
        readSession: async () => {
          sessionReads += 1
          return { email: 'corey@builderbase.co.nz', id: 'admin' }
        },
      }
    )
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(sessionReads, 0)
    const body = await response.json()
    assert.deepEqual(Object.keys(body).sort(), ['contentType', 'path', 'size', 'url'])
    assert.equal(body.url, PUBLIC_URL)
    assert.equal(body.url.startsWith('https://'), true)
    assert.equal(body.path, 'blog-images/1700000000000-abcd1234-cover.jpg')
    assert.equal(body.contentType, 'image/jpeg')
    assert.equal(body.size, 4)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].type, 'image/jpeg')
    assert.equal(calls[0].name, 'cover.jpg')
    assert.equal(calls[0].bytes.length, 4)
    assert.deepEqual(calls[0].metadata, { alt: 'Site diary cover', blogId: 'draft_15' })
    assert.equal(Object.prototype.hasOwnProperty.call(calls[0].metadata, 'published'), false)
  })

  it('accepts x-api-key and every allowed image type', async () => {
    process.env.BLOG_DRAFT_API_KEY = 'weekly-draft-secret'
    const files = [
      jpeg('cover.jpg', new Uint8Array([1, 2, 3]), 'image/jpeg'),
      jpeg('inline.png', new Uint8Array([1, 2]), 'image/png'),
      jpeg('hero.webp', new Uint8Array([1]), 'Image/WebP; charset=binary'),
      jpeg('diagram.gif', new Uint8Array([9, 9]), 'image/gif'),
    ]
    for (const file of files) {
      const calls: UploadCall[] = []
      const response = await uploadBlogImage(imageRequest({ 'x-api-key': 'weekly-draft-secret' }, { file }), {
        upload: fakeUpload(calls),
        readSession: async () => {
          throw new Error('session should not be read')
        },
      })
      assert.equal(response.status, 200)
      const body = await response.json()
      assert.equal(body.contentType, normalizeImageContentType(file.type))
      assert.equal(body.size, file.size)
      assert.equal(calls[0].type, body.contentType)
    }
  })

  it('lets an allowed admin session upload and stores no metadata when alt and blogId are omitted', async () => {
    process.env.ADMIN_ALLOWED_EMAILS = 'corey@builderbase.co.nz'
    const calls: UploadCall[] = []
    const response = await uploadBlogImage(imageRequest({}, { file: jpeg() }), {
      upload: fakeUpload(calls),
      readSession: async () => ({ email: 'Corey@BuilderBase.co.nz', id: 'uid-1' }),
    })
    assert.equal(response.status, 200)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].metadata, undefined)
    const body = await response.json()
    assert.equal(body.path.startsWith('blog-images/'), true)
  })

  it('rejects a missing credential, a bad credential, and a session that is not an admin', async () => {
    process.env.BLOG_DRAFT_API_KEY = 'weekly-draft-secret'
    process.env.ADMIN_ALLOWED_EMAILS = 'corey@builderbase.co.nz'
    const calls: UploadCall[] = []
    const upload = fakeUpload(calls)

    const missing = await uploadBlogImage(imageRequest({}, { file: jpeg() }), {
      upload,
      readSession: async () => null,
    })
    assert.equal(missing.status, 401)
    assert.equal((await missing.json()).error, 'Sign in to upload images.')

    let sessionReads = 0
    const bad = await uploadBlogImage(imageRequest({ authorization: 'Bearer wrong-secret' }, { file: jpeg() }), {
      upload,
      readSession: async () => {
        sessionReads += 1
        return { email: 'corey@builderbase.co.nz', id: 'uid-1' }
      },
    })
    assert.equal(bad.status, 401)
    assert.equal((await bad.json()).error, 'Invalid draft API key.')
    assert.equal(sessionReads, 0)

    const blankKey = await uploadBlogImage(imageRequest({ 'x-api-key': '   ' }, { file: jpeg() }), {
      upload,
      readSession: async () => null,
    })
    assert.equal(blankKey.status, 401)

    delete process.env.BLOG_DRAFT_API_KEY
    const unconfigured = await uploadBlogImage(
      imageRequest({ authorization: 'Bearer weekly-draft-secret' }, { file: jpeg() }),
      { upload, readSession: async () => null }
    )
    assert.equal(unconfigured.status, 401)

    const stranger = await uploadBlogImage(imageRequest({}, { file: jpeg() }), {
      upload,
      readSession: async () => ({ email: 'stranger@example.com', id: 'uid-2' }),
    })
    assert.equal(stranger.status, 403)
    assert.equal(calls.length, 0)
  })

  it('rejects a bad MIME type, an empty file, a missing file, and an image over 8MB', async () => {
    process.env.BLOG_DRAFT_API_KEY = 'weekly-draft-secret'
    const calls: UploadCall[] = []
    const upload = fakeUpload(calls)
    const headers = { authorization: 'Bearer weekly-draft-secret' }

    for (const type of ['text/plain', 'image/svg+xml', 'application/octet-stream', '']) {
      const response = await uploadBlogImage(imageRequest(headers, { file: jpeg('notes.txt', new Uint8Array([1]), type) }), {
        upload,
        readSession: async () => null,
      })
      assert.equal(response.status, 400)
      const body = await response.json()
      assert.equal(body.code, 'invalid_image_type')
    }

    const empty = await uploadBlogImage(imageRequest(headers, { file: jpeg('empty.jpg', new Uint8Array()) }), {
      upload,
      readSession: async () => null,
    })
    assert.equal(empty.status, 400)
    assert.equal((await empty.json()).code, 'file_missing')

    const missing = await uploadBlogImage(imageRequest(headers, { alt: 'No file' }), {
      upload,
      readSession: async () => null,
    })
    assert.equal(missing.status, 400)
    assert.equal((await missing.json()).code, 'file_missing')

    assert.equal(blogImageProblem('image/jpeg', BLOG_IMAGE_MAX_BYTES), null)
    const tooBig = blogImageProblem('image/png', BLOG_IMAGE_MAX_BYTES + 1)
    assert.equal(tooBig?.code, 'image_too_large')

    const oversized = await uploadBlogImage(
      imageRequest(headers, { file: jpeg('big.jpg', new Uint8Array(BLOG_IMAGE_MAX_BYTES + 1)) }),
      { upload, readSession: async () => null }
    )
    assert.equal(oversized.status, 400)
    assert.equal((await oversized.json()).code, 'image_too_large')
    assert.equal(calls.length, 0)
  })

  it('rejects an unsafe blog id or an overlong alt and ignores publish fields', async () => {
    process.env.BLOG_DRAFT_API_KEY = 'weekly-draft-secret'
    const calls: UploadCall[] = []
    const upload = fakeUpload(calls)
    const headers = { authorization: 'Bearer weekly-draft-secret' }

    const badId = await uploadBlogImage(imageRequest(headers, { file: jpeg(), blogId: '../published' }), {
      upload,
      readSession: async () => null,
    })
    const badIdBody = await badId.json()
    assert.equal(badId.status, 400)
    assert.equal(badIdBody.code, 'invalid_blog_id')
    assert.equal(Object.prototype.hasOwnProperty.call(badIdBody, 'ok'), false)

    const altForm = new FormData()
    altForm.append('file', jpeg())
    altForm.append('alt', jpeg('alt.png'))
    const altResponse = await uploadBlogImage(
      new Request('https://www.builderbase.co.nz/api/blogs/images', {
        method: 'POST',
        headers,
        body: altForm,
      }),
      { upload, readSession: async () => null }
    )
    const altBody = await altResponse.json()
    assert.equal(altResponse.status, 400)
    assert.equal(altBody.code, 'invalid_alt')
    assert.equal(Object.prototype.hasOwnProperty.call(altBody, 'ok'), false)

    const longAlt = await uploadBlogImage(imageRequest(headers, { file: jpeg(), alt: 'a'.repeat(501) }), {
      upload,
      readSession: async () => null,
    })
    assert.equal(longAlt.status, 400)
    assert.equal((await longAlt.json()).code, 'invalid_alt')

    const publishAttempt = await uploadBlogImage(
      imageRequest(headers, {
        file: jpeg(),
        alt: 'Cover',
        extra: { published: 'true', status: 'published' },
      }),
      { upload, readSession: async () => null }
    )
    assert.equal(publishAttempt.status, 200)
    assert.deepEqual(calls[0].metadata, { alt: 'Cover' })
    assert.equal(calls.length, 1)
  })

  it('the image route is upload-only', () => {
    const source = readFileSync(new URL('../app/api/blogs/images/route.ts', import.meta.url), 'utf8')
    assert.match(source, /export async function POST/)
    assert.equal(/\bexport\s+(async\s+)?function\s+(DELETE|PUT|PATCH)\b/.test(source), false)
    assert.equal(source.includes('uploadBlogImage'), true)
  })

  it('still cannot publish or delete with the draft credential', () => {
    for (const body of [
      { title: 'Hello', slug: 'hello', content: '<p>Hi</p>', status: 'published' },
      { title: 'Hello', slug: 'hello', content: '<p>Hi</p>', published: true },
    ]) {
      const decision = draftKeyDecision({ body, existingPublished: false })
      assert.equal(decision.ok, false)
      if (decision.ok === false) {
        assert.equal(decision.status, 403)
        assert.equal(decision.code, 'draft_key_cannot_publish')
      }
    }
    const locked = draftKeyDecision({
      body: { title: 'Hello', status: 'draft', published: false },
      existingPublished: true,
    })
    assert.equal(locked.ok, false)
    if (locked.ok === false) assert.equal(locked.code, 'draft_key_published_locked')

    const draftDelete = deletionAllowed('draft')
    assert.equal(draftDelete.ok, false)
    if (draftDelete.ok === false) {
      assert.equal(draftDelete.status, 403)
      assert.equal(draftDelete.code, 'draft_key_cannot_delete')
    }
    assert.deepEqual(deletionAllowed('admin'), { ok: true })
    assert.equal(deletionAllowed('anonymous').ok, false)
  })

  it('reports missing gallery credentials without echoing the draft key', async () => {
    process.env.BLOG_DRAFT_API_KEY = 'weekly-draft-secret'
    const response = await uploadBlogImage(imageRequest({ authorization: 'Bearer weekly-draft-secret' }, { file: jpeg() }), {
      upload: async () => {
        throw new FirebaseAdminConfigError('service account missing')
      },
      readSession: async () => null,
    })
    assert.equal(response.status, 503)
    const body = await response.json()
    assert.equal(body.code, 'admin_credentials_missing')
    assert.equal(JSON.stringify(body).includes('weekly-draft-secret'), false)
    assert.equal(JSON.stringify(body).includes('service account missing'), false)
  })

  it('builds the same public https gallery URL the admin uploader returns', () => {
    const url = galleryDownloadUrl('blog-images/cover.jpg', 'builderbase.appspot.com', 'token-1')
    assert.equal(
      url,
      'https://firebasestorage.googleapis.com/v0/b/builderbase.appspot.com/o/blog-images%2Fcover.jpg?alt=media&token=token-1'
    )
    assert.equal(url.startsWith('https://'), true)
    const metadata = galleryObjectMetadata('download-token', {
      alt: '  Cover  ',
      blogId: 'draft_15',
      firebaseStorageDownloadTokens: 'injected',
      '../path': 'nope',
    })
    assert.deepEqual(metadata, {
      firebaseStorageDownloadTokens: 'download-token',
      alt: 'Cover',
      blogId: 'draft_15',
    })
  })
})
