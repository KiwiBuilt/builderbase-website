'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useEditor, EditorContent, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { BLOG_CATEGORIES, slugForTitleChange, todayInAuckland, type BlogFaq, type PublicComment } from '@/lib/blog'
import { contentForEditor, withHeadingAnchors, type TocHeading } from '@/lib/blog-markdown'
import { prepareEditorHtml, preparePreviewBody } from '@/lib/blog-preview'
import { SITE_URL } from '@/lib/site'
import SiteFrame from '@/components/blog/SiteFrame'
import BlogComments from '@/components/blog/BlogComments'
import BlogPostArticle, { BlogPreviewBanner } from '@/components/blog/BlogPostArticle'
import { BlogFigure, TextSize, normalizeAlign, type FigureAlign } from '@/components/blog/editor-extensions'

type EditorPost = {
  title: string
  slug: string
  excerpt: string
  content: string
  metaDescription: string
  keywords: string
  category: string
  published: boolean
  featuredImage: string
  featuredImageAlt: string
  publishDate: string
  author: string
  faqs: BlogFaq[]
  slugLocked: boolean
  showToc: boolean
}

type GalleryImage = { url: string; name: string }

type ImageDraft = {
  mode: 'insert' | 'edit'
  pos: number | null
  src: string
  alt: string
  caption: string
  widthPercent: number
  align: FigureAlign
  legacyWidth: string | null
  sizeTouched: boolean
}

const fieldStyle: CSSProperties = {
  width: '100%',
  padding: '6px',
  border: '1px solid #D0D7DE',
  borderRadius: '4px',
  boxSizing: 'border-box',
  fontSize: '12px',
}

function toolStyle(active: boolean, disabled = false): CSSProperties {
  return {
    padding: '5px 9px',
    border: '1px solid #D0D7DE',
    borderRadius: 4,
    background: active ? '#FDE68A' : '#fff',
    color: '#111',
    fontSize: 13,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.45 : 1,
  }
}

function emptyPost(): EditorPost {
  return {
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    metaDescription: '',
    keywords: '',
    category: 'General',
    published: false,
    featuredImage: '',
    featuredImageAlt: '',
    publishDate: todayInAuckland(),
    author: 'Builder Base',
    faqs: [],
    slugLocked: false,
    showToc: true,
  }
}

function toEditorPost(found: Record<string, unknown>, content: string): EditorPost {
  const publishDate = typeof found.publishDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(found.publishDate)
    ? found.publishDate
    : typeof found.publishedAt === 'string' && found.publishedAt.length >= 10
      ? found.publishedAt.slice(0, 10)
      : todayInAuckland()
  const category = BLOG_CATEGORIES.includes(found.category as (typeof BLOG_CATEGORIES)[number])
    ? String(found.category)
    : 'General'
  const faqs = Array.isArray(found.faqs)
    ? found.faqs
        .filter((item) => item && typeof item === 'object')
        .map((item) => ({
          question: String((item as BlogFaq).question || ''),
          answer: String((item as BlogFaq).answer || ''),
        }))
    : []
  return {
    title: String(found.title || ''),
    slug: String(found.slug || ''),
    excerpt: String(found.excerpt || ''),
    content,
    metaDescription: String(found.metaDescription || ''),
    keywords: String(found.keywords || ''),
    category,
    published: found.published === true,
    featuredImage: String(found.featuredImage || ''),
    featuredImageAlt: String(found.featuredImageAlt || ''),
    publishDate,
    author: String(found.author || 'Builder Base'),
    faqs,
    slugLocked: found.slugLocked === true || found.published === true,
    showToc: found.showToc !== false,
  }
}

function httpsImageUrl(value: string): string | null {
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:') return null
    return url.toString()
  } catch {
    return null
  }
}

function linkUrl(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (/^mailto:[^\s]+$/i.test(trimmed)) return trimmed
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const url = new URL(withProtocol)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return url.toString()
  } catch {
    return null
  }
}

function newImageDraft(): ImageDraft {
  return {
    mode: 'insert',
    pos: null,
    src: '',
    alt: '',
    caption: '',
    widthPercent: 100,
    align: 'center',
    legacyWidth: null,
    sizeTouched: true,
  }
}

function draftFromAttrs(attrs: Record<string, unknown>, pos: number): ImageDraft {
  const align = normalizeAlign(attrs.align)
  const width = String(attrs.width || '100%')
  const percent = /^(\d{1,3})%$/.exec(width)
  return {
    mode: 'edit',
    pos,
    src: String(attrs.src || ''),
    alt: String(attrs.alt || ''),
    caption: String(attrs.caption || ''),
    widthPercent: percent ? Math.min(100, Math.max(10, Number(percent[1]))) : 100,
    align,
    legacyWidth: percent || align === 'full' ? null : width,
    sizeTouched: false,
  }
}

function resolvedWidth(draft: ImageDraft): string {
  if (draft.align === 'full') return '100%'
  if (!draft.sizeTouched && draft.legacyWidth) return draft.legacyWidth
  return `${Math.min(100, Math.max(10, Math.round(draft.widthPercent)))}%`
}

function blockValue(editor: Editor | null, _tick: number): string {
  if (!editor) return 'p'
  if (editor.isActive('heading', { level: 2 })) return 'h2'
  if (editor.isActive('heading', { level: 3 })) return 'h3'
  if (editor.isActive('heading', { level: 4 })) return 'h4'
  if (editor.isActive('textSize', { size: 'small' })) return 'small'
  if (editor.isActive('textSize', { size: 'large' })) return 'large'
  return 'p'
}

export default function BlogEditorClean() {
  const { status } = useSession()
  const router = useRouter()
  const params = useParams()
  const blogId = params?.id as string
  const isNew = !blogId || blogId === 'new'

  const [blog, setBlog] = useState<EditorPost>(emptyPost)
  const [loadedHtml, setLoadedHtml] = useState<string | null>(isNew ? '' : null)
  const [loading, setLoading] = useState(!isNew)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [generatingContent, setGeneratingContent] = useState(false)
  const [showSettings, setShowSettings] = useState(true)
  const [showAI, setShowAI] = useState(true)
  const [topic, setTopic] = useState('')
  const [topicContext, setTopicContext] = useState('')
  const [aiMode, setAiMode] = useState<'content' | 'title' | 'complete'>('complete')
  const [imageDraft, setImageDraft] = useState<ImageDraft | null>(null)
  const [imageError, setImageError] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const [generatingImageDesc, setGeneratingImageDesc] = useState(false)
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([])
  const [showFeaturedGallery, setShowFeaturedGallery] = useState(false)
  const [galleryLoading, setGalleryLoading] = useState(false)
  const [gallerySearch, setGallerySearch] = useState('')
  const [pendingAlt, setPendingAlt] = useState('')
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkHref, setLinkHref] = useState('')
  const [selectionTick, setSelectionTick] = useState(0)
  const [barHeight, setBarHeight] = useState(61)
  const [previewing, setPreviewing] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewBody, setPreviewBody] = useState<{ html: string; headings: TocHeading[] } | null>(null)
  const [previewComments, setPreviewComments] = useState<PublicComment[]>([])

  const appliedRef = useRef(isNew)
  const openImageRef = useRef<(attrs: Record<string, unknown>, pos: number) => void>(() => {})
  const pasteImageRef = useRef<(file: File) => void>(() => {})
  const uploadTarget = useRef<'featured' | 'body'>('body')
  const barRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)

  openImageRef.current = (attrs, pos) => {
    setImageError('')
    setUrlInput('')
    setImageDraft(draftFromAttrs(attrs, pos))
    void loadGalleryImages()
  }

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: 'https',
          HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
        },
      }),
      TextSize,
      BlogFigure,
      Placeholder.configure({
        placeholder: 'Write the post. The title is the page heading, so start with Heading 2.',
      }),
    ],
    content: '',
    immediatelyRender: false,
    editorProps: {
      transformPastedHTML(html) {
        return html.replace(/<(\/?)h1\b/gi, '<$1h2')
      },
      handleClickOn(_view, _pos, node, nodePos, event) {
        if (node.type.name !== 'blogFigure') return false
        event.preventDefault()
        openImageRef.current(node.attrs, nodePos)
        return true
      },
      handlePaste(_view, event) {
        const file = Array.from(event.clipboardData?.files || []).find((item) => item.type.startsWith('image/'))
        if (!file) return false
        event.preventDefault()
        pasteImageRef.current(file)
        return true
      },
    },
    onUpdate: ({ editor: current }) => {
      if (!appliedRef.current) return
      setBlog((prev) => ({ ...prev, content: current.getHTML() }))
    },
    onSelectionUpdate: () => setSelectionTick((tick) => tick + 1),
  })

  useEffect(() => {
    if (!editor || loadedHtml === null || appliedRef.current) return
    editor.commands.setContent(loadedHtml, { emitUpdate: false })
    appliedRef.current = true
    setBlog((prev) => ({ ...prev, content: editor.getHTML() }))
  }, [editor, loadedHtml])

  useEffect(() => {
    const element = barRef.current
    if (!element) return
    const update = () => setBarHeight(element.offsetHeight || 61)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [loading, status])

  useEffect(() => {
    if (!previewing) return
    backRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreviewing(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [previewing])

  useEffect(() => {
    if (!previewing || isNew) return
    let cancelled = false
    fetch(`/api/comments?blogId=${encodeURIComponent(blogId)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => [])
        if (cancelled || !Array.isArray(data)) return
        setPreviewComments(
          data
            .filter((item) => item && item.approved === true && item.name && item.content)
            .map((item) => ({
              id: String(item.id),
              name: String(item.name),
              content: String(item.content),
              createdAt: typeof item.createdAt === 'string' ? item.createdAt : null,
            }))
        )
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [previewing, isNew, blogId])

  const loadGalleryImages = async () => {
    setGalleryLoading(true)
    try {
      const res = await fetch('/api/gallery', { cache: 'no-store' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not load the gallery')
      setGalleryImages(Array.isArray(data.images) ? data.images : [])
    } catch (error) {
      console.error('Error loading gallery images:', error)
      alert(error instanceof Error ? error.message : 'Could not load the gallery')
    } finally {
      setGalleryLoading(false)
    }
  }

  const openFeaturedGallery = () => {
    uploadTarget.current = 'featured'
    setPendingAlt(blog.featuredImageAlt)
    setShowFeaturedGallery(true)
    void loadGalleryImages()
  }

  const openInsertImage = () => {
    uploadTarget.current = 'body'
    setImageError('')
    setUrlInput('')
    setImageDraft(newImageDraft())
    void loadGalleryImages()
  }

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login')
      return
    }
    if (status !== 'authenticated' || isNew) {
      if (status !== 'loading') setLoading(false)
      return
    }
    let cancelled = false
    const loadBlog = async () => {
      try {
        const res = await fetch(`/api/blogs?id=${blogId}`, { cache: 'no-store' })
        const found = await res.json().catch(() => ({}))
        if (!res.ok) {
          if (!cancelled) setLoadError(found.error || 'Could not load this post.')
          return
        }
        if (!cancelled && found?.id) {
          const raw = String(found.content || '')
          let html = contentForEditor(raw)
          try {
            html = await prepareEditorHtml(raw)
          } catch (error) {
            console.error('Could not prepare editor HTML', error)
          }
          if (cancelled) return
          appliedRef.current = false
          setBlog(toEditorPost(found, html))
          setLoadedHtml(html)
        }
      } catch (error) {
        console.error('Error loading blog:', error)
        if (!cancelled) setLoadError('Could not load this post.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadBlog()
    return () => {
      cancelled = true
    }
  }, [status, blogId, isNew, router])

  const uploadImage = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Image must be less than 10MB')
      return
    }
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch('/api/gallery', { method: 'POST', body: form })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.image?.url) throw new Error(data.error || 'Error uploading image')
      const image = data.image as GalleryImage
      setGalleryImages((prev) => [image, ...prev.filter((item) => item.name !== image.name)])
      if (uploadTarget.current === 'featured') {
        setBlog((prev) => ({ ...prev, featuredImage: image.url, featuredImageAlt: pendingAlt.trim() || prev.featuredImageAlt }))
        setShowFeaturedGallery(false)
      } else {
        setImageDraft((prev) => (prev ? { ...prev, src: image.url } : prev))
        setImageError('')
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Error uploading image')
    } finally {
      setUploading(false)
    }
  }

  pasteImageRef.current = (file) => {
    uploadTarget.current = 'body'
    setImageDraft((current) => current || newImageDraft())
    void uploadImage(file)
  }

  const chooseFeatured = (imageUrl: string) => {
    setBlog((prev) => ({ ...prev, featuredImage: imageUrl, featuredImageAlt: pendingAlt.trim() || prev.featuredImageAlt }))
    setShowFeaturedGallery(false)
  }

  const deleteImageFromGallery = async (imageName: string) => {
    if (!confirm('Delete this image from the gallery?')) return
    try {
      const res = await fetch(`/api/gallery?name=${encodeURIComponent(imageName)}`, { method: 'DELETE' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Error deleting image')
      setGalleryImages((prev) => prev.filter((img) => img.name !== imageName))
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Error deleting image')
    }
  }

  const handleTitleChange = (title: string) => {
    setBlog((prev) => ({
      ...prev,
      title,
      slug: slugForTitleChange({
        previousTitle: prev.title,
        nextTitle: title,
        currentSlug: prev.slug,
        slugLocked: prev.slugLocked,
      }),
    }))
  }

  const applyTextSize = (size: 'small' | 'large') => {
    if (!editor || !editor.state.selection.$from.parent.isTextblock) return
    if (editor.isActive('heading')) editor.chain().focus().setParagraph().run()
    const chain = editor.chain().focus()
    if (editor.state.selection.empty && editor.state.selection.$from.parent.isTextblock) {
      const from = editor.state.selection.$from.start()
      const to = editor.state.selection.$from.end()
      if (to > from) chain.setTextSelection({ from, to })
    }
    chain.setTextSize(size).run()
  }

  const applyNormal = () => {
    if (!editor || !editor.state.selection.$from.parent.isTextblock) return
    const chain = editor.chain().focus()
    if (editor.state.selection.empty) {
      const from = editor.state.selection.$from.start()
      const to = editor.state.selection.$from.end()
      if (to > from) chain.setTextSelection({ from, to })
    }
    chain.unsetTextSize().setParagraph().run()
  }

  const applyBlock = (value: string) => {
    if (!editor) return
    if (value === 'small' || value === 'large') {
      applyTextSize(value)
      return
    }
    if (value === 'h2' || value === 'h3' || value === 'h4') {
      if (!editor.state.selection.$from.parent.isTextblock) return
      editor.chain().focus().unsetTextSize().setHeading({ level: Number(value.slice(1)) as 2 | 3 | 4 }).run()
      return
    }
    applyNormal()
  }

  const openLinkEditor = () => {
    if (!editor) return
    const current = editor.getAttributes('link').href
    if (!current && editor.state.selection.empty) {
      alert('Select the text you want to link.')
      return
    }
    setLinkHref(typeof current === 'string' ? current : '')
    setLinkOpen(true)
  }

  const applyLink = () => {
    if (!editor) return
    const href = linkUrl(linkHref)
    if (!href) {
      alert('Enter a valid http, https, or mailto link.')
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
    setLinkOpen(false)
  }

  const removeLink = () => {
    editor?.chain().focus().extendMarkRange('link').unsetLink().run()
    setLinkOpen(false)
  }

  const applyImage = () => {
    if (!editor || !imageDraft) return
    const src = httpsImageUrl(imageDraft.src)
    if (!src) {
      setImageError('Choose an uploaded image or paste an https image URL.')
      return
    }
    if (!imageDraft.alt.trim()) {
      setImageError('Add alt text so the image is usable without seeing it.')
      return
    }
    const attrs = {
      src,
      alt: imageDraft.alt.trim(),
      caption: imageDraft.caption.trim(),
      width: resolvedWidth(imageDraft),
      align: imageDraft.align,
    }
    if (imageDraft.mode === 'edit' && imageDraft.pos != null) {
      editor.chain().focus().setNodeSelection(imageDraft.pos).updateAttributes('blogFigure', attrs).run()
    } else {
      editor.chain().focus().insertBlogFigure(attrs).run()
    }
    setBlog((prev) => ({ ...prev, content: editor.getHTML() }))
    setImageDraft(null)
  }

  const removeImage = () => {
    if (!editor || imageDraft?.pos == null) return
    editor.chain().focus().setNodeSelection(imageDraft.pos).deleteSelection().run()
    setBlog((prev) => ({ ...prev, content: editor.getHTML() }))
    setImageDraft(null)
  }

  const generateImageDescription = async () => {
    if (!imageDraft?.src) return
    setGeneratingImageDesc(true)
    try {
      const imgElement = document.querySelector(`img[src="${CSS.escape(imageDraft.src)}"]`) as HTMLImageElement | null
      if (!imgElement || imgElement.naturalWidth === 0) throw new Error('Image not found or not loaded in the editor')
      const canvas = document.createElement('canvas')
      canvas.width = imgElement.naturalWidth
      canvas.height = imgElement.naturalHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Cannot read this image')
      ctx.drawImage(imgElement, 0, 0)
      const base64String = canvas.toDataURL('image/jpeg', 0.8).split(',')[1]
      const response = await fetch('/api/generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'image-vision',
          prompt: 'Describe this image for alt text',
          imageData: base64String,
          imageType: 'image/jpeg',
          customRules: 'Keep it under 160 characters. Focus on what the image shows.',
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Failed to generate description')
      const description = String(data.content || '').replace(/<[^>]*>/g, '').slice(0, 160)
      setImageDraft((prev) => (prev ? { ...prev, alt: prev.alt || description, caption: prev.caption || description } : prev))
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to generate description')
    } finally {
      setGeneratingImageDesc(false)
    }
  }

  const generateAIContent = async () => {
    if (!topic.trim()) {
      alert('Please enter a topic')
      return
    }
    setGeneratingContent(true)
    try {
      const response = await fetch('/api/generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: topic.trim(),
          type: aiMode,
          topicContext: topicContext.trim(),
          category: blog.category,
          customRules: '',
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Generation failed')
      if (aiMode === 'complete') {
        const nextTitle = data.title || blog.title
        const html = typeof data.content === 'string' ? data.content : ''
        setBlog((prev) => ({
          ...prev,
          title: nextTitle,
          content: html || prev.content,
          metaDescription: data.metaDescription || prev.metaDescription,
          keywords: data.keywords || prev.keywords,
          excerpt: data.excerpt || prev.excerpt,
          slug: slugForTitleChange({
            previousTitle: prev.title,
            nextTitle,
            currentSlug: prev.slug,
            slugLocked: prev.slugLocked,
          }),
        }))
        if (html) editor?.commands.setContent(html, { emitUpdate: false })
      } else if (aiMode === 'content' && data.content) {
        editor?.commands.setContent(data.content)
      } else if (aiMode === 'title' && data.title) {
        handleTitleChange(data.title)
      }
      setTopic('')
      alert('Post content generated. Review it before publishing.')
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to generate content')
    } finally {
      setGeneratingContent(false)
    }
  }

  const handleSave = async (publish: boolean) => {
    const content = editor?.getHTML() || blog.content
    const faqs = blog.faqs
      .map((faq) => ({ question: faq.question.trim(), answer: faq.answer.trim() }))
      .filter((faq) => faq.question || faq.answer)
    if (!blog.title.trim() || !blog.slug.trim()) {
      alert('Title and slug are required')
      setShowSettings(true)
      return
    }
    if (publish && !blog.metaDescription.trim()) {
      alert('Add a meta description before publishing.')
      setShowSettings(true)
      return
    }
    if (publish && blog.featuredImage && !blog.featuredImageAlt.trim()) {
      alert('Add alt text for the hero image before publishing.')
      setShowSettings(true)
      return
    }
    setSaving(true)
    try {
      const method = isNew ? 'POST' : 'PUT'
      const res = await fetch('/api/blogs', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...blog,
          content,
          faqs,
          published: publish,
          showToc: blog.showToc,
          ...(isNew ? {} : { id: blogId }),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        alert(data.error || 'Error saving blog post')
        return
      }
      router.push('/admin/dashboard')
    } catch (error) {
      console.error('Error saving:', error)
      alert('Error saving blog post')
    } finally {
      setSaving(false)
    }
  }

  const openPreview = async () => {
    setImageDraft(null)
    setShowFeaturedGallery(false)
    setPreviewLoading(true)
    try {
      const body = await preparePreviewBody(editor?.getHTML() || blog.content)
      setPreviewBody(body)
      setPreviewing(true)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Could not open the preview.')
    } finally {
      setPreviewLoading(false)
    }
  }

  const updateFaq = (index: number, patch: Partial<BlogFaq>) => {
    setBlog((prev) => ({
      ...prev,
      faqs: prev.faqs.map((faq, faqIndex) => (faqIndex === index ? { ...faq, ...patch } : faq)),
    }))
  }

  const tocHeadings = useMemo(() => withHeadingAnchors(blog.content).headings, [blog.content])
  const styleName = blockValue(editor, selectionTick)

  if (status === 'loading' || loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}><p>Loading...</p></div>
  }
  if (status === 'unauthenticated') return null
  if (loadError) {
    return (
      <div style={{ maxWidth: '640px', margin: '80px auto', padding: '24px' }}>
        <h1 style={{ fontSize: '24px', marginBottom: '12px' }}>Could not open this post</h1>
        <p style={{ color: '#374151', lineHeight: 1.5 }}>{loadError}</p>
        <button type="button" onClick={() => router.push('/admin/dashboard')} style={{ marginTop: '16px', padding: '8px 16px' }}>Back to dashboard</button>
      </div>
    )
  }

  const snippetUrl = `${SITE_URL}/blog/${blog.slug || 'your-post'}`
  const filteredGallery = galleryImages.filter((img) => img.name.toLowerCase().includes(gallerySearch.toLowerCase()))

  return (
    <>
      <div hidden={previewing} className="blog-editor-shell" style={{ ['--blog-editor-bar' as string]: `${barHeight}px` }}>
        <div ref={barRef} className="blog-editor-topbar">
          <div style={{ maxWidth: '1600px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '14px 20px' }}>
            <h1 style={{ fontSize: '18px', fontWeight: 500, color: '#222', margin: 0 }}>{blog.title || 'Create a new post'}</h1>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => router.push('/admin/dashboard')} style={{ padding: '8px 16px', backgroundColor: '#FFF', border: '1px solid #D0D7DE', borderRadius: '5px', cursor: 'pointer', fontSize: '13px' }}>Back</button>
              <button type="button" onClick={() => void openPreview()} disabled={previewLoading} style={{ padding: '8px 16px', backgroundColor: '#FFF', border: '1px solid #D0D7DE', borderRadius: '5px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>{previewLoading ? 'Opening...' : 'View'}</button>
              <button type="button" onClick={() => handleSave(false)} disabled={saving} style={{ padding: '8px 20px', backgroundColor: '#F1F3F5', border: '1px solid #D0D7DE', borderRadius: '5px', cursor: 'pointer', fontWeight: 500, fontSize: '13px' }}>Save Draft</button>
              <button type="button" onClick={() => handleSave(true)} disabled={saving} style={{ padding: '8px 20px', backgroundColor: '#EAB308', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 600, fontSize: '13px', color: '#111' }}>Publish</button>
            </div>
          </div>
        </div>

        <div className="blog-editor-layout">
          <aside className="blog-editor-sidebar">
            <div style={{ padding: '16px', borderBottom: '1px solid #E1E8ED' }}>
              <div onClick={() => setShowSettings(!showSettings)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginBottom: showSettings ? '12px' : 0 }}>
                <h2 style={{ fontSize: '11px', fontWeight: 700, color: '#222', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Post Details</h2>
                <span style={{ fontSize: '12px', color: '#666' }}>{showSettings ? '▼' : '▶'}</span>
              </div>
              {showSettings ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#444' }}>Title
                    <input value={blog.title} onChange={(e) => handleTitleChange(e.target.value)} style={{ ...fieldStyle, marginTop: '4px' }} />
                  </label>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#444' }}>Slug
                    <input
                      value={blog.slug}
                      disabled={blog.slugLocked}
                      onChange={(e) => setBlog((prev) => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') }))}
                      style={{ ...fieldStyle, marginTop: '4px', backgroundColor: blog.slugLocked ? '#F3F4F6' : '#FFF' }}
                    />
                  </label>
                  {blog.slugLocked ? <small style={{ color: '#6B7280', fontSize: '11px' }}>This URL is locked because the post has been published.</small> : <small style={{ color: '#6B7280', fontSize: '11px' }}>The slug follows the title until you edit it or publish.</small>}
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#444' }}>Excerpt
                    <textarea value={blog.excerpt} onChange={(e) => setBlog((prev) => ({ ...prev, excerpt: e.target.value.slice(0, 300) }))} style={{ ...fieldStyle, marginTop: '4px', minHeight: '56px' }} />
                  </label>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#444' }}>Category
                    <select value={blog.category} onChange={(e) => setBlog((prev) => ({ ...prev, category: e.target.value }))} style={{ ...fieldStyle, marginTop: '4px' }}>
                      {BLOG_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                    </select>
                  </label>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#444' }}>Author
                    <input value={blog.author} onChange={(e) => setBlog((prev) => ({ ...prev, author: e.target.value }))} style={{ ...fieldStyle, marginTop: '4px' }} />
                  </label>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#444' }}>Publish date
                    <input type="date" value={blog.publishDate} onChange={(e) => setBlog((prev) => ({ ...prev, publishDate: e.target.value }))} style={{ ...fieldStyle, marginTop: '4px' }} />
                  </label>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#444' }}>Meta description (required to publish)
                    <textarea value={blog.metaDescription} maxLength={160} onChange={(e) => setBlog((prev) => ({ ...prev, metaDescription: e.target.value.slice(0, 160) }))} style={{ ...fieldStyle, marginTop: '4px', minHeight: '64px' }} />
                  </label>
                  <small style={{ color: blog.metaDescription.trim() ? '#6B7280' : '#B45309', fontSize: '11px' }}>{blog.metaDescription.length}/160</small>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#444' }}>Keywords
                    <input value={blog.keywords} onChange={(e) => setBlog((prev) => ({ ...prev, keywords: e.target.value }))} placeholder="job costing, site diary" style={{ ...fieldStyle, marginTop: '4px' }} />
                  </label>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#444', marginBottom: '4px' }}>Hero image</div>
                    {blog.featuredImage ? <img src={blog.featuredImage} alt={blog.featuredImageAlt || ''} style={{ width: '100%', height: '90px', objectFit: 'cover', borderRadius: '4px', marginBottom: '6px' }} /> : null}
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button type="button" onClick={openFeaturedGallery} style={{ flex: 1, padding: '6px', fontSize: '12px', cursor: 'pointer' }}>Choose from gallery</button>
                      {blog.featuredImage ? <button type="button" onClick={() => setBlog((prev) => ({ ...prev, featuredImage: '', featuredImageAlt: '' }))} style={{ padding: '6px', fontSize: '12px', cursor: 'pointer' }}>Remove</button> : null}
                    </div>
                    <input value={blog.featuredImageAlt} onChange={(e) => setBlog((prev) => ({ ...prev, featuredImageAlt: e.target.value }))} placeholder="Hero image alt text" style={{ ...fieldStyle, marginTop: '6px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '12px', fontWeight: 600, color: '#444' }}>
                      <input type="checkbox" checked={blog.showToc} onChange={(e) => setBlog((prev) => ({ ...prev, showToc: e.target.checked }))} style={{ marginTop: '2px' }} />
                      <span>Show section index (Table of Contents)</span>
                    </label>
                    <div style={{ marginTop: '8px', padding: '8px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '6px' }}>
                      {tocHeadings.length === 0 ? (
                        <p style={{ margin: 0, fontSize: '11px', color: '#6B7280', lineHeight: 1.45 }}>Add H2/H3 headings in the body to populate the index.</p>
                      ) : (
                        <ol style={{ margin: 0, paddingLeft: '18px' }}>
                          {tocHeadings.map((heading) => (
                            <li key={heading.id} style={{ marginLeft: heading.level === 3 ? '12px' : 0, fontSize: '12px', color: '#374151', marginBottom: '4px' }}>{heading.text}</li>
                          ))}
                        </ol>
                      )}
                      {blog.showToc && tocHeadings.length === 1 ? (
                        <p style={{ margin: '8px 0 0', fontSize: '11px', color: '#6B7280' }}>Add at least two H2 or H3 headings and the index will show on the page.</p>
                      ) : null}
                      {!blog.showToc ? <p style={{ margin: '8px 0 0', fontSize: '11px', color: '#6B7280' }}>The index is hidden on this post.</p> : null}
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#444' }}>FAQ</span>
                      <button type="button" onClick={() => setBlog((prev) => ({ ...prev, faqs: [...prev.faqs, { question: '', answer: '' }] }))} style={{ fontSize: '11px', cursor: 'pointer' }}>Add</button>
                    </div>
                    {blog.faqs.map((faq, index) => (
                      <div key={index} style={{ marginTop: '8px', padding: '8px', border: '1px solid #E5E7EB', borderRadius: '4px' }}>
                        <input value={faq.question} onChange={(e) => updateFaq(index, { question: e.target.value })} placeholder="Question" style={{ ...fieldStyle, marginBottom: '6px' }} />
                        <textarea value={faq.answer} onChange={(e) => updateFaq(index, { answer: e.target.value })} placeholder="Answer" style={{ ...fieldStyle, minHeight: '48px' }} />
                        <button type="button" onClick={() => setBlog((prev) => ({ ...prev, faqs: prev.faqs.filter((_, faqIndex) => faqIndex !== index) }))} style={{ marginTop: '4px', fontSize: '11px', cursor: 'pointer' }}>Remove</button>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '6px', padding: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280', marginBottom: '6px' }}>SEARCH SNIPPET</div>
                    <div style={{ color: '#1a0dab', fontSize: '14px', lineHeight: 1.3 }}>{blog.title || 'Post title'}</div>
                    <div style={{ color: '#006621', fontSize: '12px', margin: '2px 0 4px' }}>{snippetUrl}</div>
                    <div style={{ color: '#4b5563', fontSize: '12px', lineHeight: 1.4 }}>{blog.metaDescription || 'Add a meta description to preview the Google snippet.'}</div>
                  </div>
                </div>
              ) : null}
            </div>

            <div style={{ padding: '16px' }}>
              <div onClick={() => setShowAI(!showAI)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginBottom: showAI ? '12px' : 0 }}>
                <h2 style={{ fontSize: '11px', fontWeight: 700, color: '#222', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>AI Generator</h2>
                <span style={{ fontSize: '12px', color: '#666' }}>{showAI ? '▼' : '▶'}</span>
              </div>
              {showAI ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <select value={aiMode} onChange={(e) => setAiMode(e.target.value as 'content' | 'title' | 'complete')} style={fieldStyle}>
                    <option value="complete">Full post</option>
                    <option value="content">Body only</option>
                    <option value="title">Title only</option>
                  </select>
                  <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="What to write..." style={fieldStyle} />
                  <textarea value={topicContext} onChange={(e) => setTopicContext(e.target.value)} placeholder="Who is this for?" style={{ ...fieldStyle, minHeight: '60px' }} />
                  <button type="button" onClick={generateAIContent} disabled={generatingContent || !topic.trim()} style={{ width: '100%', padding: '10px', backgroundColor: '#228AE6', color: '#FFF', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}>{generatingContent ? 'Generating...' : 'Generate'}</button>
                </div>
              ) : null}
            </div>
          </aside>

          <div className="blog-editor-main">
            <div className="blog-editor-toolbar" role="toolbar" aria-label="Formatting">
              <button type="button" aria-label="Undo" onClick={() => editor?.chain().focus().undo().run()} disabled={!editor?.can().undo()} style={toolStyle(false, !editor?.can().undo())}>Undo</button>
              <button type="button" aria-label="Redo" onClick={() => editor?.chain().focus().redo().run()} disabled={!editor?.can().redo()} style={toolStyle(false, !editor?.can().redo())}>Redo</button>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#444' }}>
                <span className="sr-only">Text style</span>
                <select aria-label="Text style" value={styleName} onChange={(e) => applyBlock(e.target.value)} style={{ ...fieldStyle, width: 'auto', padding: '5px 8px' }}>
                  <option value="p">Normal</option>
                  <option value="small">Small</option>
                  <option value="large">Large</option>
                  <option value="h2">Heading 2</option>
                  <option value="h3">Heading 3</option>
                  <option value="h4">Heading 4</option>
                </select>
              </label>
              <button type="button" aria-label="Bold" aria-pressed={editor?.isActive('bold') || false} onClick={() => editor?.chain().focus().toggleBold().run()} style={toolStyle(Boolean(editor?.isActive('bold')))}><strong>B</strong></button>
              <button type="button" aria-label="Italic" aria-pressed={editor?.isActive('italic') || false} onClick={() => editor?.chain().focus().toggleItalic().run()} style={toolStyle(Boolean(editor?.isActive('italic')))}><em>I</em></button>
              <button type="button" aria-label="Underline" aria-pressed={editor?.isActive('underline') || false} onClick={() => editor?.chain().focus().toggleUnderline().run()} style={toolStyle(Boolean(editor?.isActive('underline')))}><u>U</u></button>
              <button type="button" aria-label="Strikethrough" aria-pressed={editor?.isActive('strike') || false} onClick={() => editor?.chain().focus().toggleStrike().run()} style={toolStyle(Boolean(editor?.isActive('strike')))}><s>S</s></button>
              <button type="button" aria-label="Bullet list" aria-pressed={editor?.isActive('bulletList') || false} onClick={() => editor?.chain().focus().toggleBulletList().run()} style={toolStyle(Boolean(editor?.isActive('bulletList')))}>Bullets</button>
              <button type="button" aria-label="Numbered list" aria-pressed={editor?.isActive('orderedList') || false} onClick={() => editor?.chain().focus().toggleOrderedList().run()} style={toolStyle(Boolean(editor?.isActive('orderedList')))}>Numbered</button>
              <button type="button" aria-label="Blockquote" aria-pressed={editor?.isActive('blockquote') || false} onClick={() => editor?.chain().focus().toggleBlockquote().run()} style={toolStyle(Boolean(editor?.isActive('blockquote')))}>Quote</button>
              <button type="button" aria-label="Link" aria-pressed={editor?.isActive('link') || false} onClick={openLinkEditor} style={toolStyle(Boolean(editor?.isActive('link')) || linkOpen)}>Link</button>
              <button type="button" aria-label="Insert image" onClick={openInsertImage} style={toolStyle(false)}>Image</button>
              {linkOpen ? (
                <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input aria-label="Link URL" value={linkHref} onChange={(e) => setLinkHref(e.target.value)} placeholder="https://example.com" style={{ ...fieldStyle, width: 220 }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink() } }} />
                  <button type="button" onClick={applyLink} style={toolStyle(false)}>Apply</button>
                  <button type="button" onClick={removeLink} style={toolStyle(false)}>Remove</button>
                  <button type="button" onClick={() => setLinkOpen(false)} style={toolStyle(false)}>Cancel</button>
                </span>
              ) : null}
            </div>
            <div className="blog-editor-canvas">
              <EditorContent editor={editor} />
              <p style={{ marginTop: 16, fontSize: 12, color: '#6B7280' }}>Click an image to resize it, set alt text, or add a caption. Body headings stay H2–H4 so the title remains the only H1.</p>
            </div>
          </div>
        </div>
      </div>

      {previewing && previewBody ? (
        <div className="blog-preview-overlay">
          <SiteFrame>
            <BlogPreviewBanner
              message="Draft Preview — this includes unsaved edits and is only visible to you."
              onBack={() => setPreviewing(false)}
              backRef={backRef}
            />
            <BlogPostArticle
              title={blog.title || 'Untitled'}
              slug={blog.slug}
              excerpt={blog.excerpt}
              category={blog.category}
              author={blog.author}
              featuredImage={blog.featuredImage}
              featuredImageAlt={blog.featuredImageAlt}
              publishDate={blog.publishDate}
              faqs={blog.faqs}
              showToc={blog.showToc}
              bodyHtml={previewBody.html}
              headings={previewBody.headings}
            />
            {!isNew ? <BlogComments blogId={blogId} initialComments={previewComments} /> : null}
          </SiteFrame>
        </div>
      ) : null}

      {imageDraft ? (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 70, padding: 16 }} onMouseDown={() => setImageDraft(null)}>
          <div role="dialog" aria-label={imageDraft.mode === 'edit' ? 'Edit image' : 'Insert image'} onMouseDown={(event) => event.stopPropagation()} style={{ background: '#fff', borderRadius: 8, padding: 20, width: 'min(760px, 100%)', maxHeight: '90vh', overflow: 'auto' }}>
            <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>{imageDraft.mode === 'edit' ? 'Edit image' : 'Insert image'}</h2>
            {imageDraft.src ? <img src={imageDraft.src} alt="" crossOrigin="anonymous" style={{ maxWidth: '100%', maxHeight: 180, display: 'block', margin: '0 auto 12px', objectFit: 'contain' }} /> : null}
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Alt text
              <textarea value={imageDraft.alt} onChange={(e) => setImageDraft({ ...imageDraft, alt: e.target.value })} style={{ ...fieldStyle, fontSize: 13, minHeight: 56, marginTop: 4 }} />
            </label>
            <button type="button" onClick={() => void generateImageDescription()} disabled={generatingImageDesc || !imageDraft.src} style={{ marginBottom: 10 }}>{generatingImageDesc ? 'Working...' : 'Suggest alt text'}</button>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Caption
              <input value={imageDraft.caption} onChange={(e) => setImageDraft({ ...imageDraft, caption: e.target.value })} placeholder="Optional caption under the image" style={{ ...fieldStyle, fontSize: 13, marginTop: 4 }} />
            </label>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Size</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              {[[33, 'Small 33%'], [50, 'Medium 50%'], [75, 'Large 75%'], [100, 'Full 100%']].map(([percent, label]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setImageDraft({
                    ...imageDraft,
                    widthPercent: Number(percent),
                    sizeTouched: true,
                    legacyWidth: null,
                    align: imageDraft.align === 'full' && Number(percent) < 100 ? 'center' : imageDraft.align,
                  })}
                  style={toolStyle(imageDraft.sizeTouched && imageDraft.widthPercent === Number(percent) && imageDraft.align !== 'full')}
                >
                  {label}
                </button>
              ))}
            </div>
            <label style={{ display: 'block', fontSize: 12, color: '#444', marginBottom: 10 }}>
              Custom width {imageDraft.widthPercent}%
              <input
                type="range"
                min={10}
                max={100}
                value={imageDraft.widthPercent}
                onChange={(e) => {
                  const widthPercent = Number(e.target.value)
                  setImageDraft({
                    ...imageDraft,
                    widthPercent,
                    sizeTouched: true,
                    legacyWidth: null,
                    align: imageDraft.align === 'full' && widthPercent < 100 ? 'center' : imageDraft.align,
                  })
                }}
                style={{ width: '100%', marginTop: 4 }}
              />
            </label>
            {!imageDraft.sizeTouched && imageDraft.legacyWidth ? <p style={{ fontSize: 12, color: '#6B7280', marginTop: 0 }}>Current saved width is {imageDraft.legacyWidth}. Choose a size to replace it.</p> : null}
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Alignment</div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              {(['left', 'center', 'full'] as FigureAlign[]).map((align) => (
                <button
                  key={align}
                  type="button"
                  onClick={() => setImageDraft({
                    ...imageDraft,
                    align,
                    widthPercent: align === 'full' ? 100 : imageDraft.widthPercent,
                    sizeTouched: align === 'full' ? true : imageDraft.sizeTouched,
                    legacyWidth: align === 'full' ? null : imageDraft.legacyWidth,
                  })}
                  style={toolStyle(imageDraft.align === align)}
                >
                  {align === 'full' ? 'Full' : align === 'left' ? 'Left' : 'Center'}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              <input aria-label="Image URL" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="https:// image URL" style={{ ...fieldStyle, fontSize: 13 }} />
              <button type="button" onClick={() => {
                const src = httpsImageUrl(urlInput)
                if (!src) {
                  setImageError('Image URLs need to start with https://')
                  return
                }
                setImageDraft({ ...imageDraft, src })
                setImageError('')
              }} style={toolStyle(false)}>Use URL</button>
            </div>
            <button type="button" onClick={() => { uploadTarget.current = 'body'; document.getElementById('gallery-file-input')?.click() }} disabled={uploading} style={{ marginBottom: 12, padding: '8px 12px', background: '#228AE6', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>{uploading ? 'Uploading...' : 'Upload image'}</button>
            <input value={gallerySearch} onChange={(e) => setGallerySearch(e.target.value)} placeholder="Search gallery..." style={{ ...fieldStyle, marginBottom: 8, fontSize: 13 }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 8, maxHeight: 180, overflow: 'auto' }}>
              {galleryLoading ? <p>Loading gallery...</p> : filteredGallery.map((img) => (
                <button key={img.name} type="button" onClick={() => { setImageDraft({ ...imageDraft, src: img.url }); setImageError('') }} style={{ padding: 0, border: imageDraft.src === img.url ? '2px solid #EAB308' : '1px solid #E5E7EB', background: '#fff', cursor: 'pointer' }}>
                  <img src={img.url} alt={img.name} style={{ width: '100%', height: 72, objectFit: 'cover', display: 'block' }} />
                </button>
              ))}
            </div>
            {imageError ? <p role="alert" style={{ color: '#991B1B', fontSize: 13 }}>{imageError}</p> : null}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 16 }}>
              {imageDraft.mode === 'edit' ? <button type="button" onClick={removeImage}>Remove image</button> : <span />}
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setImageDraft(null)}>Cancel</button>
                <button type="button" onClick={applyImage} style={{ background: '#EAB308', border: 'none', borderRadius: 4, padding: '8px 14px', fontWeight: 600, cursor: 'pointer' }}>{imageDraft.mode === 'edit' ? 'Update image' : 'Insert image'}</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {showFeaturedGallery ? (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 70 }}>
          <div style={{ backgroundColor: '#FFF', borderRadius: '8px', padding: '24px', maxWidth: '800px', width: '90%', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '18px', margin: 0 }}>Choose the hero image</h2>
              <button type="button" onClick={() => setShowFeaturedGallery(false)} style={{ fontSize: '24px', background: 'none', border: 'none', cursor: 'pointer' }} aria-label="Close">×</button>
            </div>
            <input value={pendingAlt} onChange={(e) => setPendingAlt(e.target.value)} placeholder="Alt text for the hero image" style={{ ...fieldStyle, margin: '12px 0', fontSize: '13px' }} />
            <input value={gallerySearch} onChange={(e) => setGallerySearch(e.target.value)} placeholder="Search gallery..." style={{ ...fieldStyle, marginBottom: '12px', fontSize: '13px' }} />
            <button type="button" onClick={() => { uploadTarget.current = 'featured'; document.getElementById('gallery-file-input')?.click() }} disabled={uploading} style={{ marginBottom: '12px', padding: '10px', background: '#228AE6', color: '#FFF', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>{uploading ? 'Uploading...' : 'Upload new image'}</button>
            <div style={{ overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '10px' }}>
              {galleryLoading ? <p>Loading gallery...</p> : filteredGallery.map((img) => (
                <div key={img.name} style={{ position: 'relative' }}>
                  <img src={img.url} alt={img.name} onClick={() => chooseFeatured(img.url)} style={{ width: '100%', height: '120px', objectFit: 'cover', cursor: 'pointer' }} />
                  <button type="button" onClick={() => deleteImageFromGallery(img.name)} style={{ position: 'absolute', top: 4, right: 4 }} title="Delete image">Delete</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
      <input id="gallery-file-input" type="file" accept="image/*" hidden onChange={(e) => { const file = e.target.files?.[0]; if (file) void uploadImage(file); e.target.value = '' }} />
    </>
  )
}
