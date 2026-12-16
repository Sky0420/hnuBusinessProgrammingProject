import { useEffect, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { MetricCard } from '../components/ui/MetricCard'
import { PageHeader } from '../components/ui/PageHeader'
import { getQuestionSets } from '../lib/questionStore'
import type { PageActions } from '../types/navigation'
import type { StudyMaterial } from '../types/studyMaterial'

interface DashboardPageProps extends PageActions {
  materials: StudyMaterial[]
  materialsLoading: boolean
}

export function DashboardPage({
  onNavigate,
  materials,
  materialsLoading,
}: DashboardPageProps) {
  const [questionSetCount, setQuestionSetCount] = useState<number | null>(null)
  const [questionSetError, setQuestionSetError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    getQuestionSets()
      .then((sets) => {
        if (isMounted) {
          setQuestionSetCount(sets.length)
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setQuestionSetError(
            error instanceof Error ? error.message : '문제 세트 수를 불러오지 못했습니다.',
          )
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  const completedMaterialCount = materials.filter((material) => material.status === 'completed').length

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Button onClick={() => onNavigate('materials')}>
            <Icon name="file" />
            학습자료 추가
          </Button>
        }
        description="저장된 학습자료와 문제 생성 현황을 확인해 보세요."
        eyebrow="학습 대시보드"
        title="오늘의 학습"
      />

      <Card className="overflow-hidden border-0 bg-gradient-to-r from-brand-600 to-accent p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
              AI Study Mate
            </span>
            <h2 className="mt-4 text-xl font-bold sm:text-2xl">작은 복습이 실력을 만듭니다.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
              학습자료를 정리하고, 필요한 문제를 만들어 꾸준한 학습을 이어가세요.
            </p>
          </div>
          <Button
            className="w-full border-white/30 bg-white text-slate-950 hover:bg-white/90 hover:text-slate-950 sm:w-auto"
            onClick={() => onNavigate('review')}
          >
            복습 화면 보기
            <Icon name="arrow-right" />
          </Button>
        </div>
      </Card>

      <section aria-label="학습 요약" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          helper="IndexedDB에 저장된 자료"
          icon="book"
          label="학습자료"
          value={materialsLoading ? '불러오는 중' : `${materials.length}개`}
        />
        <MetricCard
          helper="페이지별 텍스트 추출 완료"
          icon="check"
          label="텍스트 추출 완료"
          tone="green"
          value={materialsLoading ? '불러오는 중' : `${completedMaterialCount}개`}
        />
        <MetricCard
          helper="이 브라우저에 저장된 문제 세트"
          icon="sparkles"
          label="문제 세트"
          tone="purple"
          value={questionSetError ? '확인 불가' : questionSetCount === null ? '불러오는 중' : `${questionSetCount}개`}
        />
      </section>

      {questionSetError && (
        <p className="text-sm text-rose-700" role="alert">{questionSetError}</p>
      )}

      <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">최근 학습자료</h2>
              <p className="mt-1 text-xs text-ink-muted">이 브라우저에 저장된 PDF 자료</p>
            </div>
            <Button onClick={() => onNavigate('materials')} size="sm" variant="outline">
              모두 보기
            </Button>
          </div>
          {materialsLoading ? (
            <p className="mt-5 text-sm text-ink-muted" role="status">자료를 불러오는 중입니다…</p>
          ) : materials.length > 0 ? (
            <ul className="mt-5 divide-y divide-line">
              {materials.slice(0, 3).map((material) => (
                <li className="flex items-center gap-3 py-3" key={material.id}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon name="file" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{material.fileName}</span>
                    <span className="mt-1 block text-xs text-ink-muted">
                      {material.status === 'completed' ? `${material.pageCount}페이지 · 텍스트 추출 완료` : material.status === 'processing' ? '텍스트 추출 중' : '텍스트 추출 실패'}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-xl bg-page p-4 text-sm text-ink-muted">
              저장된 학습자료가 없습니다. PDF를 등록하면 이곳에 표시됩니다.
            </p>
          )}
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">오늘 복습</h2>
              <p className="mt-1 text-xs text-ink-muted">복습 일정은 아직 제공되지 않습니다.</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600">
              <Icon name="rotate" />
            </span>
          </div>
          <div className="mt-5 rounded-2xl border border-dashed border-line p-4">
            <p className="text-sm font-semibold text-ink">복습할 항목이 없습니다.</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              문제 풀이 기록과 복습 일정 기능이 연결되면 이곳에 표시됩니다.
            </p>
          </div>
          <Button className="mt-4 w-full" onClick={() => onNavigate('review')} variant="secondary">
            복습 목록 열기
            <Icon name="arrow-right" />
          </Button>
        </Card>
      </section>
    </div>
  )
}
