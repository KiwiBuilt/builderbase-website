import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { blogPostSitemapEntries, staticSitemapEntries } from './sitemap-entries.ts'

describe('sitemap entries', () => {
  it('includes the marketing pages and published posts, and can stand alone without posts', () => {
    const site = 'https://www.builderbase.co.nz'
    const staticUrls = staticSitemapEntries(site).map((entry) => entry.url)
    assert.deepEqual(staticUrls, [
      site,
      `${site}/blog`,
      `${site}/trust`,
      `${site}/about`,
      `${site}/privacy`,
    ])

    const posts = blogPostSitemapEntries(site, [
      { slug: 'site-diary', modified: '2026-11-11T00:00:00.000Z' },
      { slug: '', modified: '2026-11-11T00:00:00.000Z' },
      { slug: 'undated', modified: 'not-a-date' },
    ])
    assert.equal(posts.length, 2)
    assert.equal(posts[0].url, `${site}/blog/site-diary`)
    assert.equal(posts[0].lastModified?.toISOString(), '2026-11-11T00:00:00.000Z')
    assert.equal(posts[1].lastModified, undefined)
    assert.deepEqual(blogPostSitemapEntries(site, []), [])
  })
})
