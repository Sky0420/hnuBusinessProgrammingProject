import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { MetricCard } from '../components/ui/MetricCard'
import { PageHeader } from '../components/ui/PageHeader'
import type { PageActions } from '../types/navigation'

const weeklyBars = [
  { day: '월', value: 35 },
  { day: '화', value: 58 },
  { day: '수', value: 44 },
  { day: '목', value: 76 },
  { day: '금', value: 52 },
  { day: '토', value: 88 },
  { day: '일', value: 40 },
]

export function StatisticsPage({ onNavigate }: PageActions) {
  return (
    <div className="space-y-6">
      <PageHeader
        description="학습 통계 화면의 시각적 예시입니다. 수치는 실제 학습 이력에서 집계되지 않았습니다."
        eyebrow="학습 리포트 · 시연 데이터"
        title="학습 통계"
        action={<Button onClick={() => onNavigate('dashboard')} variant="outline">대시보드로</Button>}
      />

      <section aria-label="통계 요약 예시" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard helper="시연용 예시" icon="pencil" label="풀이한 문제" value="28문제" />
        <MetricCard helper="실제 채점 결과 아님" icon="check" label="예시 정답률" tone="green" value="82%" />
        <MetricCard helper="집계 기준 미구현" icon="clock" label="예시 학습 시간" tone="purple" value="3시간 20분" />
        <MetricCard helper="실제 진도 계산 아님" icon="chart" label="예시 학습 진도" tone="amber" value="68%" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">요일별 문제 풀이</h2>
              <p className="mt-1 text-xs text-ink-muted">막대 높이는 화면 시연을 위한 임의의 예시입니다.</p>
            </div>
            <span className="rounded-full bg-page px-3 py-1.5 text-xs font-semibold text-ink-muted">최근 7일 · 예시</span>
          </div>
          <div aria-label="요일별 시연 데이터 그래프" className="mt-7 grid h-56 grid-cols-7 items-end gap-3 sm:gap-5">
            {weeklyBars.map((bar) => (
              <div className="flex h-full flex-col items-center justify-end gap-2" key={bar.day}>
                <span className="text-[10px] font-semibold text-ink-subtle">{bar.value}%</span>
                <div className="flex h-full w-full items-end rounded-t-lg bg-brand-50">
                  <div className="w-full rounded-t-lg bg-gradient-to-t from-brand-600 to-accent" style={{ height: `${bar.value}%` }} />
                </div>
                <span className="text-xs text-ink-muted">{bar.day}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div>
            <h2 className="text-base font-bold">문제 유형별 비중</h2>
            <p className="mt-1 text-xs text-ink-muted">데이터와 비율은 모두 시연 예시입니다.</p>
          </div>
          <div className="mt-6 space-y-5">
            {[
              { label: '객관식', percent: 56, color: 'bg-brand-500' },
              { label: 'OX', percent: 25, color: 'bg-violet-500' },
              { label: '단답형', percent: 19, color: 'bg-amber-400' },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-xs">
                  <span className="font-semibold">{item.label}</span>
                  <span className="text-ink-muted">{item.percent}% · 예시</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-page">
                  <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 border-t border-line pt-4 text-xs leading-5 text-ink-subtle">
            통계 기간, 정답률 분모, 학습량 집계 방식은 아직 확정되지 않았습니다.
          </p>
        </Card>
      </section>
    </div>
  )
}
