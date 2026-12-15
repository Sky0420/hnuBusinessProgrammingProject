import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { MetricCard } from '../components/ui/MetricCard'
import { PageHeader } from '../components/ui/PageHeader'
import type { PageActions } from '../types/navigation'

export function DashboardPage({ onNavigate }: PageActions) {
  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Button onClick={() => onNavigate('materials')}>
            <Icon name="file" />
            학습자료 추가
          </Button>
        }
        description="오늘의 학습 흐름과 복습할 내용을 한눈에 확인해 보세요."
        eyebrow="학습 대시보드 · 시연 데이터"
        title="오늘의 학습"
      />

      <Card className="overflow-hidden border-0 bg-gradient-to-r from-brand-600 to-accent p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
              예시 학습 현황
            </span>
            <h2 className="mt-4 text-xl font-bold sm:text-2xl">작은 복습이 실력을 만듭니다.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
              아래 수치와 학습 기록은 화면 확인을 위한 예시이며 실제 저장된 정보가 아닙니다.
            </p>
          </div>
          <Button
            className="w-full border-white/30 bg-white text-brand-700 hover:bg-white/90 sm:w-auto"
            onClick={() => onNavigate('review')}
          >
            복습 화면 보기
            <Icon name="arrow-right" />
          </Button>
        </div>
      </Card>

      <section aria-label="학습 요약" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard helper="시연용으로 표시된 수치" icon="book" label="이번 주 풀이" value="12문제" />
        <MetricCard helper="실제 풀이 기록에 기반하지 않음" icon="check" label="예시 정답률" tone="green" value="82%" />
        <MetricCard helper="시연용 복습 목록" icon="rotate" label="복습 예정" tone="purple" value="6문제" />
        <MetricCard helper="숙련도 계산 미구현" icon="clock" label="확인할 항목" tone="amber" value="3개" />
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">주간 학습 흐름</h2>
              <p className="mt-1 text-xs text-ink-muted">시연용 예시 데이터 · 실제 기록 아님</p>
            </div>
            <span className="rounded-full bg-page px-3 py-1 text-xs font-medium text-ink-muted">최근 7일</span>
          </div>
          <div aria-label="요일별 예시 학습량 막대 그래프" className="mt-6 grid h-40 grid-cols-7 items-end gap-3">
            {[42, 68, 51, 82, 60, 92, 48].map((height, index) => (
              <div className="flex h-full flex-col items-center justify-end gap-2" key={height + index}>
                <div className="flex h-full w-full items-end rounded-t-lg bg-brand-50">
                  <div className="w-full rounded-t-lg bg-brand-500/80" style={{ height: `${height}%` }} />
                </div>
                <span className="text-[10px] text-ink-subtle">{['월', '화', '수', '목', '금', '토', '일'][index]}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">오늘 복습</h2>
              <p className="mt-1 text-xs text-ink-muted">화면 이동만 지원하는 시연 목록</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600">
              <Icon name="rotate" />
            </span>
          </div>
          <div className="mt-5 space-y-3">
            <div className="rounded-2xl border border-line p-4">
              <p className="text-sm font-semibold">기한 초과 예시</p>
              <p className="mt-1 text-xs text-ink-muted">데이터베이스 정규화 · 2문제</p>
            </div>
            <div className="rounded-2xl border border-line p-4">
              <p className="text-sm font-semibold">오늘 예정 예시</p>
              <p className="mt-1 text-xs text-ink-muted">마케팅 개념 복습 · 4문제</p>
            </div>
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
