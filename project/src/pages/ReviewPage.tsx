import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { demoReviewGroups } from '../data/demoData'
import type { PageActions } from '../types/navigation'

const groupToneClasses: Record<string, string> = {
  rose: 'bg-rose-50 text-rose-700',
  blue: 'bg-brand-50 text-brand-700',
  amber: 'bg-amber-50 text-amber-700',
  green: 'bg-emerald-50 text-emerald-700',
}

export function ReviewPage({ onNavigate, onNotice }: PageActions) {
  return (
    <div className="space-y-6">
      <PageHeader
        description="복습 영역과 문제 진입 흐름을 보여주는 예시입니다. 일정은 계산·저장되지 않습니다."
        eyebrow="학습 공간 · 복습 시연"
        title="맞춤형 복습"
        action={
          <Button onClick={() => onNotice('시연 화면입니다. 정답 여부와 풀이 시간을 반영하는 복습 알고리즘은 아직 구현되지 않았습니다.')} variant="outline">
            알고리즘 안내
          </Button>
        }
      />

      <Card className="border-brand-100 bg-brand-50/70 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-brand-600">
            <Icon name="rotate" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-brand-900">복습 일정은 예시입니다</h2>
            <p className="mt-1 text-xs leading-5 text-brand-800">
              실제 추천에는 정답 여부와 풀이 시간이 사용되어야 하지만, 이번 화면에는 계산 로직이 연결되지 않았습니다.
            </p>
          </div>
        </div>
      </Card>

      <section aria-label="복습 분류" className="grid gap-4 md:grid-cols-2">
        {demoReviewGroups.map((group) => (
          <Card className="min-w-0 p-5 sm:p-6" key={group.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">{group.title}</h2>
                <p className="mt-1 text-xs text-ink-muted">{group.description} · 시연 예시</p>
              </div>
              <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${groupToneClasses[group.tone]}`}>
                {group.count}
              </span>
            </div>
            <ul className="mt-5 space-y-3">
              {group.items.map((item) => (
                <li className="flex items-center gap-3 rounded-xl bg-page px-3 py-3 text-sm" key={`${group.id}-${item}`}>
                  <span className="h-2 w-2 rounded-full bg-brand-400" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{item}</span>
                  <span className="text-[10px] font-semibold text-ink-subtle">예시</span>
                </li>
              ))}
            </ul>
            {group.id !== 'complete' && (
              <Button className="mt-5 w-full" onClick={() => onNavigate('practice')} variant="outline">
                예시 문제 화면 열기
                <Icon name="arrow-right" />
              </Button>
            )}
          </Card>
        ))}
      </section>
    </div>
  )
}
