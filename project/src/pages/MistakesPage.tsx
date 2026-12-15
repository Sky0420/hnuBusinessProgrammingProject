import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { demoMistakes } from '../data/demoData'
import type { PageActions } from '../types/navigation'

export function MistakesPage({ onNavigate }: PageActions) {
  return (
    <div className="space-y-6">
      <PageHeader
        description="오답 목록의 화면 구성 예시입니다. 표시된 항목은 실제 풀이 기록이 아닙니다."
        eyebrow="학습 공간 · 시연 데이터"
        title="오답노트"
        action={<span className="rounded-full bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">예시 3문제</span>}
      />

      <Card className="border-rose-100 bg-rose-50/60 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-rose-600">
            <Icon name="book" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-rose-900">시연용 예시 데이터</h2>
            <p className="mt-1 text-xs leading-5 text-rose-800">
              오답 판정, 기록 저장, 개념 취약도 분석은 아직 연결되지 않았습니다.
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4">
        {demoMistakes.map((mistake, index) => (
          <Card className="p-5 sm:p-6" key={mistake.id}>
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-sm font-bold text-rose-600">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold">{mistake.topic}</h2>
                    <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">오답 예시</span>
                  </div>
                  <p className="mt-2 text-xs text-ink-muted">{mistake.material} · {mistake.date}</p>
                  <p className="mt-3 text-sm leading-6 text-ink-muted">
                    문제와 해설은 서비스 연결 전의 예시 카드입니다. 실제 제출 답안이나 저장된 정답 정보가 아닙니다.
                  </p>
                </div>
              </div>
              <Button className="shrink-0" onClick={() => onNavigate('practice')} variant="outline">
                문제 화면 보기
                <Icon name="arrow-right" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
