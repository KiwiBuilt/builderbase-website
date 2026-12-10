export type TocHeading = {
  level: 2 | 3
  id: string
  text: string
}

const HTML_MARK =
  /<\/?(?:p|div|h[1-6]|ul|ol|li|figure|figcaption|img|blockquote|br|hr|strong|em|b|i|u|s|a|span|pre|code|table|thead|tbody|tr|td|th|script|iframe)\b/i

export function isHtmlContent(content: string): boolean {
  return HTML_MARK.test(content || '')
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function isSafeHttpUrl(url: string): boolean {
  if (!/^https?:\/\/[^\s"'<>\\]+$/i.test(url)) return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function isSafeHttpsUrl(url: string): boolean {
  if (!/^https:\/\/[^\s"'<>\\]+$/i.test(url)) return false
  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

function isSafeHref(url: string): boolean {
  if (/^mailto:[^\s"'<>\\]+$/i.test(url)) return true
  return isSafeHttpUrl(url)
}

function renderInline(source: string): string {
  const tokens: string[] = []
  const hold = (html: string) => {
    const token = `\u0000${tokens.length}\u0000`
    tokens.push(html)
    return token
  }
  let text = source
  text = text.replace(/!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)/gi, (match, alt: string, src: string) => {
    if (!isSafeHttpsUrl(src)) return match
    return hold(`<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" />`)
  })
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label: string, href: string) => {
    if (!isSafeHref(href)) return match
    return hold(`<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`)
  })
  text = text.replace(/`([^`]+)`/g, (_match, code: string) => hold(`<code>${escapeHtml(code)}</code>`))
  text = escapeHtml(text)
  text = text.replace(/~~([^~]+)~~/g, '<s>$1</s>')
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>')
  text = text.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>')
  text = text.replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>')
  return text.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => tokens[Number(index)] || '')
}

function markdownHeadingLevel(hashes: number): 2 | 3 | 4 {
  if (hashes <= 2) return 2
  if (hashes === 3) return 3
  return 4
}

function figureHtml(src: string, alt: string): string {
  return `<figure class="blog-figure align-center" style="width:100%" data-align="center" data-width="100%"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" /></figure>`
}

export function markdownToHtml(markdown: string): string {
  const lines = (markdown || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
  const blocks: string[] = []
  const paragraph: string[] = []
  const flushParagraph = () => {
    if (!paragraph.length) return
    const text = paragraph.join(' ').trim()
    paragraph.length = 0
    if (text) blocks.push(`<p>${renderInline(text)}</p>`)
  }

  let index = 0
  while (index < lines.length) {
    const trimmed = lines[index].trim()
    if (!trimmed) {
      flushParagraph()
      index += 1
      continue
    }
    if (trimmed.startsWith('```')) {
      flushParagraph()
      const code: string[] = []
      index += 1
      while (index < lines.length && !lines[index].trim().startsWith('```')) {
        code.push(lines[index])
        index += 1
      }
      if (index < lines.length) index += 1
      blocks.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`)
      continue
    }
    const heading = /^(#{1,6})\s+(.+)$/.exec(trimmed)
    if (heading) {
      flushParagraph()
      const level = markdownHeadingLevel(heading[1].length)
      blocks.push(`<h${level}>${renderInline(heading[2])}</h${level}>`)
      index += 1
      continue
    }
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      flushParagraph()
      blocks.push('<hr />')
      index += 1
      continue
    }
    if (trimmed.startsWith('>')) {
      flushParagraph()
      const quote: string[] = []
      while (index < lines.length && lines[index].trim().startsWith('>')) {
        quote.push(lines[index].trim().replace(/^>\s?/, ''))
        index += 1
      }
      blocks.push(`<blockquote><p>${renderInline(quote.join(' '))}</p></blockquote>`)
      continue
    }
    const image = /^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/i.exec(trimmed)
    if (image && isSafeHttpsUrl(image[2])) {
      flushParagraph()
      blocks.push(figureHtml(image[2], image[1]))
      index += 1
      continue
    }
    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph()
      const items: string[] = []
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
        items.push(`<li>${renderInline(lines[index].trim().replace(/^[-*]\s+/, ''))}</li>`)
        index += 1
      }
      blocks.push(`<ul>${items.join('')}</ul>`)
      continue
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      flushParagraph()
      const items: string[] = []
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
        items.push(`<li>${renderInline(lines[index].trim().replace(/^\d+\.\s+/, ''))}</li>`)
        index += 1
      }
      blocks.push(`<ol>${items.join('')}</ol>`)
      continue
    }
    paragraph.push(trimmed)
    index += 1
  }
  flushParagraph()
  return blocks.join('')
}

export function contentForEditor(content: string): string {
  const source = content || ''
  if (!source.trim()) return ''
  if (isHtmlContent(source)) return source
  return markdownToHtml(source)
}

function decodeHeadingText(innerHtml: string): string {
  return innerHtml
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function headingSlug(text: string): string {
  const slug = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
  return slug || 'section'
}

function uniqueHeadingId(base: string, used: Set<string>): string {
  if (!used.has(base)) {
    used.add(base)
    return base
  }
  let suffix = 2
  while (used.has(`${base}-${suffix}`)) suffix += 1
  const id = `${base}-${suffix}`
  used.add(id)
  return id
}

export function withHeadingAnchors(html: string): { html: string; headings: TocHeading[] } {
  const used = new Set<string>()
  const headings: TocHeading[] = []
  const next = (html || '').replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (_match, level: string, attrs: string, inner: string) => {
    const text = decodeHeadingText(inner)
    const id = uniqueHeadingId(headingSlug(text), used)
    const headingLevel = Number(level) === 3 ? 3 : 2
    headings.push({ level: headingLevel, id, text: text || 'Section' })
    const cleanAttrs = (attrs || '').replace(/\sid\s*=\s*(["']).*?\1/gi, '')
    return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`
  })
  return { html: next, headings }
}

export function shouldShowToc(showToc: boolean, headings: TocHeading[]): boolean {
  return showToc && headings.length >= 2
}
