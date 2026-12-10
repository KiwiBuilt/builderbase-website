import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import {
  adminPublishingDecision,
  adminSignInBlock,
  deletionAllowed,
  draftKeyDecision,
  isAllowedAdminEmail,
  mergeBlogWriteBody,
  parseAdminAllowedEmails,
  presentedDraftKey,
  readBlogStatusIntent,
  withBlogStatus,
} from './blog-access.ts'

const previousDraftKey = process.env.BLOG_DRAFT_API_KEY
const previousAllow = process.env.ADMIN_ALLOWED_EMAILS

afterEach(() => {
  if (previousDraftKey === undefined) delete process.env.BLOG_DRAFT_API_KEY
  else process.env.BLOG_DRAFT_API_KEY = previousDraftKey
  if (previousAllow === undefined) delete process.env.ADMIN_ALLOWED_EMAILS
  else process.env.ADMIN_ALLOWED_EMAILS = previousAllow
})

const draftBody = {
  title: 'Weekly site diary',
  slug: 'weekly-site-diary',
  content: '<p>Walk the site first.</p>',
  status: 'draft',
}

describe('draft API key policy', () => {
  it('forces an omitted or draft status through and rejects every publish attempt', () => {
    assert.deepEqual(draftKeyDecision({ body: draftBody, existingPublished: false }), { ok: true })
    assert.deepEqual(
      draftKeyDecision({ body: { ...draftBody, status: undefined }, existingPublished: false }),
      { ok: true }
    )
    const omitted = readBlogStatusIntent({ title: 'Hello' })
    assert.equal(omitted.ok, true)
    if (omitted.ok) assert.equal(omitted.specified, false)

    for (const body of [
      { ...draftBody, status: 'published' },
      { ...draftBody, status: ' Published ' },
      { title: draftBody.title, slug: draftBody.slug, content: draftBody.content, published: true },
      { title: 'Hello', slug: 'hello', status: 'published' },
    ]) {
      const decision = draftKeyDecision({ body, existingPublished: false })
      assert.equal(decision.ok, false)
      if (decision.ok === false) {
        assert.equal(decision.status, 403)
        assert.equal(decision.code, 'draft_key_cannot_publish')
      }
    }

    const flagged = draftKeyDecision({ body: draftBody, existingPublished: false, publishingFlag: true })
    assert.equal(flagged.ok, false)
    if (flagged.ok === false) assert.equal(flagged.code, 'draft_key_cannot_publish')

    const mismatch = draftKeyDecision({
      body: { ...draftBody, published: true },
      existingPublished: false,
    })
    assert.equal(mismatch.ok, false)
    if (mismatch.ok === false) {
      assert.equal(mismatch.status, 400)
      assert.equal(mismatch.code, 'invalid_status')
    }
  })

  it('refuses to modify a published post, including an unpublish', () => {
    const decision = draftKeyDecision({
      body: { ...draftBody, status: 'draft', published: false },
      existingPublished: true,
    })
    assert.equal(decision.ok, false)
    if (decision.ok === false) {
      assert.equal(decision.status, 403)
      assert.equal(decision.code, 'draft_key_published_locked')
    }
  })

  it('rejects a delete from the draft key and keeps admin delete', () => {
    const draft = deletionAllowed('draft')
    assert.equal(draft.ok, false)
    if (draft.ok === false) {
      assert.equal(draft.status, 403)
      assert.equal(draft.code, 'draft_key_cannot_delete')
    }
    assert.deepEqual(deletionAllowed('admin'), { ok: true })
    assert.equal(deletionAllowed('anonymous').ok, false)
  })

  it('accepts the bearer token or x-api-key only when it matches the configured key', () => {
    process.env.BLOG_DRAFT_API_KEY = 'weekly-draft-secret'
    const headers = (values: Record<string, string>) => ({
      get(name: string) {
        return values[name.toLowerCase()] ?? null
      },
    })
    assert.deepEqual(presentedDraftKey(headers({})), { present: false })
    assert.deepEqual(presentedDraftKey(headers({ authorization: 'Bearer weekly-draft-secret' })), {
      present: true,
      valid: true,
    })
    assert.deepEqual(presentedDraftKey(headers({ 'x-api-key': 'weekly-draft-secret' })), {
      present: true,
      valid: true,
    })
    assert.deepEqual(presentedDraftKey(headers({ authorization: 'bearer weekly-draft-secret' })), {
      present: true,
      valid: true,
    })
    const wrong = presentedDraftKey(headers({ authorization: 'Bearer wrong-secret' }))
    assert.equal(wrong.present, true)
    if (wrong.present) assert.equal(wrong.valid, false)
    assert.equal(
      (presentedDraftKey(headers({
        authorization: 'Bearer weekly-draft-secret',
        'x-api-key': 'other',
      })) as { valid: boolean }).valid,
      false
    )
    delete process.env.BLOG_DRAFT_API_KEY
    assert.deepEqual(presentedDraftKey(headers({ 'x-api-key': 'weekly-draft-secret' })), {
      present: true,
      valid: false,
    })
  })

  it('keeps admin publishing explicit and patches a draft without dropping fields', () => {
    assert.deepEqual(adminPublishingDecision({ published: true }, false), { ok: true, publishing: true })
    assert.deepEqual(adminPublishingDecision({ status: 'draft' }, true), { ok: true, publishing: false })
    assert.deepEqual(adminPublishingDecision({ title: 'Hello' }, false), { ok: true, publishing: false })
    assert.deepEqual(adminPublishingDecision({ title: 'Hello' }, true), { ok: true, publishing: true })
    const invalid = adminPublishingDecision({ status: 'live' }, false)
    assert.equal(invalid.ok, false)

    const merged = mergeBlogWriteBody(
      {
        title: 'Old title',
        slug: 'old-title',
        excerpt: 'Old',
        content: '<p>Old</p>',
        metaDescription: 'Old meta',
        keywords: 'diary',
        category: 'Guides',
        author: 'Corey',
        publishDate: '2026-12-01',
        featuredImage: '',
        featuredImageAlt: '',
        faqs: [],
      },
      { excerpt: 'New excerpt', status: 'draft' }
    )
    assert.equal(merged.title, 'Old title')
    assert.equal(merged.slug, 'old-title')
    assert.equal(merged.excerpt, 'New excerpt')
    assert.equal(merged.showToc, true)
    assert.equal(
      mergeBlogWriteBody(
        {
          title: 'Old title',
          slug: 'old-title',
          excerpt: 'Old',
          content: '<p>Old</p>',
          metaDescription: 'Old meta',
          keywords: 'diary',
          category: 'Guides',
          author: 'Corey',
          publishDate: '2026-12-01',
          featuredImage: '',
          featuredImageAlt: '',
          faqs: [],
          showToc: false,
        },
        { excerpt: 'New excerpt' }
      ).showToc,
      false
    )
    assert.equal(merged.status, 'draft')
    assert.equal(Object.prototype.hasOwnProperty.call(merged, 'published'), false)
    const publishPatch = mergeBlogWriteBody(
      {
        title: 'Old title',
        slug: 'old-title',
        excerpt: 'Old',
        content: '<p>Old</p>',
        metaDescription: 'Old meta',
        keywords: 'diary',
        category: 'Guides',
        author: 'Corey',
        publishDate: '2026-12-01',
        featuredImage: '',
        featuredImageAlt: '',
        faqs: [],
      },
      { status: 'published' }
    )
    const blocked = draftKeyDecision({ body: publishPatch, existingPublished: false })
    assert.equal(blocked.ok, false)
    if (blocked.ok === false) assert.equal(blocked.status, 403)
    assert.equal(withBlogStatus({ published: false }).status, 'draft')
    assert.equal(withBlogStatus({ published: true }).status, 'published')
  })
})

describe('admin email allow-list', () => {
  it('parses a comma-separated list without case or surrounding spaces', () => {
    assert.deepEqual(parseAdminAllowedEmails(' Corey@BuilderBase.co.nz, office@builderbase.co.nz ,, '), [
      'corey@builderbase.co.nz',
      'office@builderbase.co.nz',
    ])
    assert.deepEqual(parseAdminAllowedEmails(''), [])
    assert.deepEqual(parseAdminAllowedEmails(undefined), [])
    assert.equal(isAllowedAdminEmail('COREY@builderbase.co.nz', ' corey@builderbase.co.nz '), true)
    assert.equal(isAllowedAdminEmail('other@builderbase.co.nz', 'corey@builderbase.co.nz'), false)
    assert.equal(isAllowedAdminEmail('corey@builderbase.co.nz', ''), false)
    assert.equal(isAllowedAdminEmail('  ', 'corey@builderbase.co.nz'), false)
    assert.equal(adminSignInBlock('corey@builderbase.co.nz', ''), 'Admin sign-in is not configured.')
    assert.equal(
      adminSignInBlock('stranger@example.com', 'corey@builderbase.co.nz'),
      'This account is not allowed to access admin.'
    )
    assert.equal(adminSignInBlock('Corey@BuilderBase.co.nz', 'corey@builderbase.co.nz'), null)
  })
})
