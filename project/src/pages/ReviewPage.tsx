import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import type { PageActions } from '../types/navigation'

export function ReviewPage({ onNavigate }: PageActions) {
  return (
    <div className="space-y-6">
      <PageHeader
        description="정답 여부와 풀이 시간을 반영한 복습 일정은 아직 제공되지 않습니다."
        eyebrow="학습 공간"
        title="맞춤형 복습"
      />

      <Card className="mx-auto max-w-2xl p-8 text-center sm:p-10">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-violet-600">
          <Icon name="rotate" />
        </span>
        <h2 className="mt-4 text-base font-bold">복습 일정이 없습니다.</h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          문제 풀이 이력과 개인별 복습 일정 기능이 구현되면 이곳에서 확인할 수 있습니다.
        </p>
        <Button className="mt-5" onClick={() => onNavigate('generation')} variant="outline">
          문제 생성 화면으로
          <Icon name="arrow-right" />
        </Button>
      </Card>
    </div>
  )
}
