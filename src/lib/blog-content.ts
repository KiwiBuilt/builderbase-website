import sanitizeHtml from 'sanitize-html'
import { isHtmlContent, markdownToHtml, withHeadingAnchors, type TocHeading } from './blog-markdown.ts'

const ALLOWED_TAGS = [
  'h2',
  'h3',
  'h4',
  'p',
  'br',
  'ul',
  'ol',
  'li',
  'a',
  'strong',
  'em',
  'b',
  'i',
  'u',
  's',
  'strike',
  'del',
  'span',
  'blockquote',
  'code',
  'pre',
  'img',
  'figure',
  'figcaption',
  'hr',
]

const WIDTH_STYLE = [/^(?:[1-9]\d?|100)%$/, /^\d{2,4}px$/]

export function sanitizeBlogHtml(html: string): string {
  return sanitizeHtml(html || '', {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ['href', 'title', 'rel', 'target'],
      img: ['src', 'alt', 'title', 'width', 'height', 'class', 'style'],
      figure: ['class', 'style', 'data-align', 'data-width'],
      span: ['class'],
      h2: ['id'],
      h3: ['id'],
      h4: ['id'],
    },
    allowedClasses: {
      figure: ['blog-figure', 'align-left', 'align-center', 'align-full'],
      span: ['blog-text-sm', 'blog-text-lg'],
    },
    allowedStyles: {
      figure: { width: WIDTH_STYLE },
      img: { width: WIDTH_STYLE },
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['https'],
    },
    allowProtocolRelative: false,
    transformTags: {
      h1: 'h2',
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          rel: 'noopener noreferrer',
        },
      }),
    },
  }).trim()
}

export function blogContentToHtml(content: string): string {
  const source = content || ''
  if (!source.trim()) return ''
  if (isHtmlContent(source)) return sanitizeBlogHtml(source)
  return sanitizeBlogHtml(markdownToHtml(source))
}

export function renderArticleBody(content: string): { html: string; headings: TocHeading[] } {
  return withHeadingAnchors(blogContentToHtml(content))
}
