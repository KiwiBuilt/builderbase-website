import { Mark, Node, mergeAttributes } from '@tiptap/core'

export type FigureAlign = 'left' | 'center' | 'full'

export function normalizeAlign(value: unknown): FigureAlign {
  if (value === 'left' || value === 'full') return value
  return 'center'
}

export function normalizeWidth(value: unknown, align: FigureAlign): string {
  if (align === 'full') return '100%'
  const raw = String(value || '').trim().toLowerCase()
  const percent = /^(\d{1,3})%$/.exec(raw)
  if (percent) {
    const size = Number(percent[1])
    if (size >= 1 && size <= 100) return `${size}%`
  }
  const pixels = /^(\d{2,4})(?:px)?$/.exec(raw)
  if (pixels) return `${pixels[1]}px`
  return '100%'
}

function alignFromClass(className: string): FigureAlign {
  if (/\balign-left\b/.test(className)) return 'left'
  if (/\balign-full\b/.test(className)) return 'full'
  return 'center'
}

function readElement(dom: unknown): HTMLElement | null {
  if (dom instanceof HTMLElement) return dom
  return null
}

export const TextSize = Mark.create({
  name: 'textSize',
  excludes: '',
  inclusive: true,
  addAttributes() {
    return {
      size: {
        default: null,
        parseHTML: (element) => {
          if (element.classList.contains('blog-text-sm')) return 'small'
          if (element.classList.contains('blog-text-lg')) return 'large'
          return null
        },
        renderHTML: (attributes) => {
          if (attributes.size === 'small') return { class: 'blog-text-sm' }
          if (attributes.size === 'large') return { class: 'blog-text-lg' }
          return {}
        },
      },
    }
  },
  parseHTML() {
    return [{ tag: 'span.blog-text-sm' }, { tag: 'span.blog-text-lg' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0]
  },
  addCommands() {
    return {
      setTextSize:
        (size: 'small' | 'large') =>
        ({ commands }) =>
          commands.setMark(this.name, { size }),
      unsetTextSize:
        () =>
        ({ commands }) =>
          commands.unsetMark(this.name),
    }
  },
})

export const BlogFigure = Node.create({
  name: 'blogFigure',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return {
      src: { default: null },
      alt: { default: '' },
      caption: { default: '' },
      width: { default: '100%' },
      align: { default: 'center' },
    }
  },
  parseHTML() {
    return [
      {
        tag: 'figure',
        priority: 100,
        getAttrs(dom) {
          const element = readElement(dom)
          const image = element?.querySelector('img')
          if (!element || !image?.getAttribute('src')) return false
          const caption = element.querySelector('figcaption')?.textContent?.trim() || ''
          const align = normalizeAlign(element.getAttribute('data-align') || alignFromClass(element.className))
          const width = element.getAttribute('data-width') || element.style.width || image.getAttribute('width') || '100%'
          return {
            src: image.getAttribute('src'),
            alt: image.getAttribute('alt') || '',
            caption,
            width: normalizeWidth(width, align),
            align,
          }
        },
      },
      {
        tag: 'img[src]',
        priority: 50,
        getAttrs(dom) {
          const element = readElement(dom)
          if (!element || element.closest('figure')) return false
          const src = element.getAttribute('src')
          if (!src) return false
          const width = element.getAttribute('width') || element.style.width || '100%'
          return {
            src,
            alt: element.getAttribute('alt') || '',
            caption: '',
            width: normalizeWidth(width, 'center'),
            align: 'center',
          }
        },
      },
    ]
  },
  renderHTML({ HTMLAttributes }) {
    const align = normalizeAlign(HTMLAttributes.align)
    const width = normalizeWidth(HTMLAttributes.width, align)
    const imgAttrs: Record<string, string> = {
      src: String(HTMLAttributes.src || ''),
      alt: String(HTMLAttributes.alt || ''),
    }
    if (/^\d{2,4}px$/.test(width)) imgAttrs.width = width.replace(/px$/, '')
    const figureAttrs = {
      class: `blog-figure align-${align}`,
      style: `width:${width}`,
      'data-align': align,
      'data-width': width,
    }
    const caption = String(HTMLAttributes.caption || '').trim()
    if (!caption) return ['figure', figureAttrs, ['img', imgAttrs]]
    return ['figure', figureAttrs, ['img', imgAttrs], ['figcaption', {}, caption]]
  },
  addCommands() {
    return {
      insertBlogFigure:
        (attrs: { src: string; alt?: string; caption?: string; width?: string; align?: FigureAlign }) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: {
              src: attrs.src,
              alt: attrs.alt || '',
              caption: attrs.caption || '',
              width: normalizeWidth(attrs.width, normalizeAlign(attrs.align)),
              align: normalizeAlign(attrs.align),
            },
          }),
    }
  },
})

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    blogFigure: {
      insertBlogFigure: (attrs: {
        src: string
        alt?: string
        caption?: string
        width?: string
        align?: FigureAlign
      }) => ReturnType
    }
    textSize: {
      setTextSize: (size: 'small' | 'large') => ReturnType
      unsetTextSize: () => ReturnType
    }
  }
}
