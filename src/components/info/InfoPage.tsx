import type { ReactNode } from 'react'
import Link from 'next/link'
import SiteFrame from '@/components/blog/SiteFrame'

export default function InfoPage({
  kicker,
  title,
  lede,
  children,
}: {
  kicker: string
  title: string
  lede: string
  children: ReactNode
}) {
  return (
    <SiteFrame>
      <header className="info-page-hero">
        <div className="container-custom">
          <nav className="info-page-crumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span> / </span>
            <span>{title}</span>
          </nav>
          <p className="info-page-kicker">{kicker}</p>
          <h1 className="info-page-title">{title}</h1>
          <div className="info-page-rule" aria-hidden="true" />
          <p className="info-page-lede">{lede}</p>
        </div>
      </header>
      <div className="info-page-main">
        <div className="container-custom info-page-body">{children}</div>
      </div>
    </SiteFrame>
  )
}
