'use server'

import { getServerSession } from 'next-auth/next'
import { authOptions } from './auth'
import { isAllowedAdminEmail } from './blog-access'
import { blogContentToHtml, renderArticleBody } from './blog-content'
import type { TocHeading } from './blog-markdown'

async function assertAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email || !isAllowedAdminEmail(session.user.email)) {
    throw new Error('Sign in to preview posts.')
  }
}

function clip(content: string): string {
  return typeof content === 'string' ? content.slice(0, 200_000) : ''
}

export async function prepareEditorHtml(content: string): Promise<string> {
  await assertAdmin()
  return blogContentToHtml(clip(content))
}

export async function preparePreviewBody(content: string): Promise<{ html: string; headings: TocHeading[] }> {
  await assertAdmin()
  return renderArticleBody(clip(content))
}
