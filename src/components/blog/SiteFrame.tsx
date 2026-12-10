import Header from '@/components/Header'
import Footer from '@/components/Footer'

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Header />
      <main className="site-main">{children}</main>
      <Footer />
    </div>
  )
}
