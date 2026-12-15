import { useState, type ReactNode } from 'react'
import { Button } from '../ui/Button'

interface AppLayoutProps {
  children: ReactNode
}

const navigation = [
  { label: '시작 안내', href: '#main-content' },
  { label: '공통 UI', href: '#design-system' },
]

export function AppLayout({ children }: AppLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div id="top" className="min-h-screen bg-page text-ink">
      <a
        className="sr-only z-50 rounded-lg bg-white px-4 py-3 text-sm text-brand-700 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        href="#main-content"
      >
        본문으로 건너뛰기
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
        <div className="page-container flex h-16 items-center justify-between sm:h-[72px]">
          <a className="inline-flex items-center gap-2.5 rounded-lg" href="#top" aria-label="AI Study Mate 홈">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent text-xs font-bold text-white shadow-sm">
              AI
            </span>
            <span className="font-display text-sm font-bold tracking-tight sm:text-base">
              AI Study <span className="text-brand-600">Mate</span>
            </span>
          </a>

          <nav
            id="primary-navigation"
            aria-label="주요 메뉴"
            className={`${menuOpen ? 'grid' : 'hidden'} absolute left-0 right-0 top-full gap-1 border-b border-line bg-white p-4 shadow-card md:static md:flex md:items-center md:gap-2 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            {navigation.map((item) => (
              <a
                key={item.href}
                className="rounded-xl px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-brand-50 hover:text-brand-700"
                href={item.href}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-line bg-page px-3 py-1.5 text-xs font-medium text-ink-muted lg:inline-flex">
              공통 기반 구성 중
            </span>
            <Button
              aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-controls="primary-navigation"
              aria-expanded={menuOpen}
              className="md:hidden"
              onClick={() => setMenuOpen((isOpen) => !isOpen)}
              size="sm"
              variant="outline"
            >
              <span className="grid gap-1" aria-hidden="true">
                <span className="h-0.5 w-4 rounded-full bg-current" />
                <span className="h-0.5 w-4 rounded-full bg-current" />
                <span className="h-0.5 w-4 rounded-full bg-current" />
              </span>
            </Button>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t border-line bg-white">
        <div className="page-container flex flex-col gap-2 py-6 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
          <span className="font-semibold text-ink-muted">AI Study Mate</span>
          <span>현재는 공통 개발 기반을 구성하는 단계입니다.</span>
        </div>
      </footer>
    </div>
  )
}
