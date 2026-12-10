import { NextRequest } from 'next/server'
import { readBlogs, removeBlog, writeBlog } from '@/lib/blog-http'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  return readBlogs(request)
}

export async function POST(request: NextRequest) {
  return writeBlog(request, 'create')
}

export async function PUT(request: NextRequest) {
  return writeBlog(request, 'replace')
}

export async function DELETE(request: NextRequest) {
  return removeBlog(request)
}
