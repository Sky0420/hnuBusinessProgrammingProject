import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import type { PageActions } from '../types/navigation'

export function StatisticsPage({ onNavigate }: PageActions) {
  return (
    <div className="space-y-6">
      <PageHeader
        action={<Button onClick={() => onNavigate('dashboard')} variant="outline">대시보드로</Button>}
        description="문제 풀이 기록이 쌓이면 학습량과 정답률을 집계합니다."
        eyebrow="학습 리포트"
        title="학습 통계"
      />

      <Card className="mx-auto max-w-2xl p-8 text-center sm:p-10">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <Icon name="chart" />
        </span>
        <h2 className="mt-4 text-base font-bold">표시할 학습 기록이 없습니다.</h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          문제 풀이와 기록 저장 기능은 아직 구현되지 않았으므로 통계가 표시되지 않습니다.
        </p>
      </Card>
    </div>
  )
}
