import { useState, type ReactNode } from 'react'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import type { PageId } from '../../types/navigation'

interface AppLayoutProps {
  activePage: PageId
  children: ReactNode
  onNavigate: (page: PageId) => void
}

interface NavigationItem {
  id: PageId
  label: string
  icon: IconName
}

const navigationGroups: { label: string; items: NavigationItem[] }[] = [
  {
    label: '학습 공간',
    items: [
      { id: 'dashboard', label: '학습 대시보드', icon: 'home' },
      { id: 'materials', label: '학습자료 관리', icon: 'file' },
      { id: 'generation', label: '문제 생성', icon: 'sparkles' },
      { id: 'practice', label: '문제 풀이', icon: 'pencil' },
      { id: 'mistakes', label: '오답노트', icon: 'book' },
      { id: 'review', label: '맞춤 복습', icon: 'rotate' },
    ],
  },
  {
    label: '학습 리포트',
    items: [{ id: 'statistics', label: '학습 통계', icon: 'chart' }],
  },
]

export function AppLayout({ activePage, children, onNavigate }: AppLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div id="top" className="min-h-screen bg-page text-ink">
      <a
        className="sr-only z-[60] rounded-lg bg-white px-4 py-3 text-sm text-brand-700 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        href="#main-content"
      >
        본문으로 건너뛰기
      </a>

      {menuOpen && (
        <button
          aria-label="메뉴 닫기"
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          onClick={() => setMenuOpen(false)}
          type="button"
        />
      )}

      <aside
        aria-label="사이드 메뉴"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-white transition-transform duration-200 ${
          menuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible lg:translate-x-0'
        }`}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
          <a
            aria-label="AI Study Mate 대시보드"
            className="inline-flex items-center gap-2.5 rounded-lg"
            href="#top"
            onClick={(event) => {
              event.preventDefault()
              onNavigate('dashboard')
              setMenuOpen(false)
            }}
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent text-xs font-bold text-white shadow-sm">
              AI
            </span>
            <span className="font-display text-sm font-bold tracking-tight">
              AI Study <span className="text-brand-600">Mate</span>
            </span>
          </a>
          <Button
            aria-label="사이드 메뉴 닫기"
            className="lg:hidden"
            onClick={() => setMenuOpen(false)}
            size="sm"
            variant="ghost"
          >
            <Icon name="close" />
          </Button>
        </div>

        <nav aria-label="주요 메뉴" className="flex-1 space-y-7 overflow-y-auto px-3 py-6" id="primary-navigation">
          {navigationGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-subtle">
                {group.label}
              </p>
              <div className="grid gap-1">
                {group.items.map((item) => {
                  const isActive = activePage === item.id

                  return (
                    <button
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-brand-50 text-brand-700'
                          : 'text-ink-muted hover:bg-page hover:text-ink'
                      }`}
                      key={item.id}
                      onClick={() => {
                        onNavigate(item.id)
                        setMenuOpen(false)
                      }}
                      type="button"
                    >
                      <Icon className={isActive ? 'text-brand-600' : ''} name={item.icon} />
                      <span>{item.label}</span>
                      {item.id === 'review' && (
                        <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-brand-700">
                          예시
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="m-4 rounded-2xl border border-brand-100 bg-brand-50 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-brand-700">
            <span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden="true" />
            로그인 없는 로컬 모드
          </div>
          <p className="mt-2 text-xs leading-5 text-ink-muted">
            PDF와 생성된 문제는 이 브라우저에 저장됩니다. 문제 풀이와 학습 기록은 아직 구현되지 않았습니다.
          </p>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
          <div className="page-container flex h-[68px] items-center justify-between gap-3 sm:h-[72px]">
            <div className="flex items-center gap-3">
              <Button
                aria-controls="primary-navigation"
                aria-expanded={menuOpen}
                aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
                className="lg:hidden"
                onClick={() => setMenuOpen((isOpen) => !isOpen)}
                size="sm"
                variant="outline"
              >
                <Icon name={menuOpen ? 'close' : 'menu'} />
              </Button>
              <div>
                <p className="text-xs font-medium text-ink-muted sm:text-sm">오늘도 꾸준히, 한 걸음씩</p>
                <p className="hidden text-[11px] text-ink-subtle sm:block">AI Study Mate 학습 공간</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-[11px] font-bold text-brand-700 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
              PDF 로컬 저장
            </span>
          </div>
        </header>

        <main id="main-content" className="min-h-[calc(100vh-140px)]">
          {children}
        </main>

        <footer className="border-t border-line bg-white">
          <div className="page-container flex flex-col gap-1 py-5 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
            <span className="font-semibold text-ink-muted">AI Study Mate</span>
            <span>PDF 원본·추출 텍스트·생성된 문제는 이 브라우저에 저장됩니다. 풀이 기록은 아직 구현되지 않았습니다.</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
