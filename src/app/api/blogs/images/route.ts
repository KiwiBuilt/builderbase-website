import { NextRequest } from 'next/server'
import { uploadBlogImage } from '@/lib/blog-image-http'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  return uploadBlogImage(request)
}
