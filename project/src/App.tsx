import { useState, type ComponentType } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { Button } from './components/ui/Button'
import { DashboardPage } from './pages/DashboardPage'
import { GenerationPage } from './pages/GenerationPage'
import { MaterialsPage } from './pages/MaterialsPage'
import { MistakesPage } from './pages/MistakesPage'
import { PracticePage } from './pages/PracticePage'
import { PlansPage } from './pages/PlansPage'
import { ReviewPage } from './pages/ReviewPage'
import { StatisticsPage } from './pages/StatisticsPage'
import { useStudyMaterials } from './hooks/useStudyMaterials'
import type { NavigationOptions, PageActions, PageId } from './types/navigation'

const pages: Record<Exclude<PageId, 'dashboard' | 'materials' | 'generation' | 'practice'>, ComponentType<PageActions>> = {
  mistakes: MistakesPage,
  review: ReviewPage,
  statistics: StatisticsPage,
  plans: PlansPage,
}

function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard')
  const [notice, setNotice] = useState('')
  const [practiceRequest, setPracticeRequest] = useState<NavigationOptions | null>(null)
  const studyMaterials = useStudyMaterials()
  const ActivePage =
    activePage === 'dashboard' ||
    activePage === 'materials' ||
    activePage === 'generation' ||
    activePage === 'practice'
      ? null
      : pages[activePage]

  const pageActions: PageActions = {
    onNavigate: (page, options) => {
      setActivePage(page)
      setPracticeRequest(page === 'practice' ? options ?? null : null)
      setNotice('')
    },
    onNotice: setNotice,
  }

  return (
    <AppLayout activePage={activePage} onNavigate={pageActions.onNavigate}>
      <div className="page-container space-y-5 py-6 sm:py-8">
        {notice && (
          <div
            className="flex items-start justify-between gap-4 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700"
            role="status"
          >
            <p>{notice}</p>
            <Button
              aria-label="안내 닫기"
              className="shrink-0"
              onClick={() => setNotice('')}
              size="sm"
              variant="ghost"
            >
              닫기
            </Button>
          </div>
        )}
        {activePage === 'dashboard' ? (
          <DashboardPage
            materials={studyMaterials.materials}
            materialsLoading={studyMaterials.isLoading}
            onNavigate={pageActions.onNavigate}
            onNotice={pageActions.onNotice}
          />
        ) : activePage === 'generation' ? (
          <GenerationPage
            materials={studyMaterials.materials}
            materialsError={studyMaterials.loadError}
            materialsLoading={studyMaterials.isLoading}
            onNavigate={pageActions.onNavigate}
          />
        ) : activePage === 'practice' ? (
          <PracticePage
            {...pageActions}
            initialQuestionIds={practiceRequest?.questionIds}
            initialSetId={practiceRequest?.questionSetId}
          />
        ) : ActivePage ? (
          <ActivePage {...pageActions} />
        ) : (
          <MaterialsPage {...pageActions} {...studyMaterials} />
        )}
      </div>
    </AppLayout>
  )
}

export default App
