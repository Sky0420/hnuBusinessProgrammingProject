import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import type { PageActions } from '../types/navigation'

export function PracticePage({ onNavigate }: PageActions) {
  return (
    <div className="space-y-6">
      <PageHeader
        description="문제 풀이와 답안 저장 기능은 아직 연결되지 않았습니다."
        eyebrow="학습 공간"
        title="문제 풀이"
      />

      <Card className="mx-auto max-w-2xl p-8 text-center sm:p-10">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <Icon name="pencil" />
        </span>
        <h2 className="mt-4 text-base font-bold">풀이할 문제가 없습니다.</h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          문제 풀이 기능이 준비되면 저장된 문제 세트를 풀고 결과를 기록할 수 있습니다.
        </p>
        <Button className="mt-5" onClick={() => onNavigate('generation')}>
          문제 생성 화면으로
          <Icon name="arrow-right" />
        </Button>
      </Card>
    </div>
  )
}
