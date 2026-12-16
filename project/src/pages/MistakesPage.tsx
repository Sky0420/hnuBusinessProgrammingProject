import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import type { PageActions } from '../types/navigation'

export function MistakesPage({ onNavigate }: PageActions) {
  return (
    <div className="space-y-6">
      <PageHeader
        description="문제 풀이 결과와 오답 기록이 저장되면 이곳에서 확인할 수 있습니다."
        eyebrow="학습 공간"
        title="오답노트"
      />

      <Card className="mx-auto max-w-2xl p-8 text-center sm:p-10">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">
          <Icon name="book" />
        </span>
        <h2 className="mt-4 text-base font-bold">저장된 오답이 없습니다.</h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          문제 풀이 및 오답 저장 기능은 아직 구현되지 않았습니다.
        </p>
        <Button className="mt-5" onClick={() => onNavigate('generation')} variant="outline">
          문제 생성 화면으로
          <Icon name="arrow-right" />
        </Button>
      </Card>
    </div>
  )
}
