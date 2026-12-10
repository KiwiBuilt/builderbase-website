import { NextRequest } from 'next/server'
import { readBlogs, removeBlog, writeBlog } from '@/lib/blog-http'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ id: string }> }

async function pathId(context: RouteContext) {
  const { id } = await context.params
  return id
}

export async function GET(request: NextRequest, context: RouteContext) {
  return readBlogs(request, await pathId(context))
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return writeBlog(request, 'patch', await pathId(context))
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return removeBlog(request, await pathId(context))
}
