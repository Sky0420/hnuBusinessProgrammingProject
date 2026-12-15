import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { demoQuestion } from '../data/demoData'
import type { PageActions } from '../types/navigation'

export function PracticePage({ onNotice, onNavigate }: PageActions) {
  const [selectedChoice, setSelectedChoice] = useState('')

  return (
    <div className="space-y-6">
      <PageHeader
        description="아래 문항은 화면 확인용으로 만든 예시입니다. 제출해도 채점되거나 풀이 시간이 저장되지 않습니다."
        eyebrow="학습 공간 · 문제 시연"
        title="문제 풀이"
        action={
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-muted">
            <Icon name="clock" />
            예시 타이머 00:42
          </span>
        }
      />

      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex items-center justify-between text-xs font-medium text-ink-muted">
          <span>데이터베이스 개론 · 예시 문제</span>
          <span>1 / 5 · 진행 UI 예시</span>
        </div>
        <div className="mb-2 h-2 overflow-hidden rounded-full bg-brand-100">
          <div className="h-full w-1/5 rounded-full bg-brand-500" />
        </div>

        <Card className="mt-5 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">객관식 · 예시</span>
            <span className="rounded-full bg-page px-3 py-1 text-xs font-semibold text-ink-muted">난이도 보통 · 임시값</span>
          </div>
          <h2 className="mt-5 text-lg font-bold leading-8 sm:text-xl">{demoQuestion.question}</h2>

          <fieldset className="mt-6 grid gap-3">
            <legend className="sr-only">답안을 선택하세요</legend>
            {demoQuestion.choices.map((choice, index) => {
              const isSelected = selectedChoice === choice.id

              return (
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm leading-6 transition-colors ${
                    isSelected ? 'border-brand-300 bg-brand-50' : 'border-line hover:border-brand-200 hover:bg-page'
                  }`}
                  key={choice.id}
                >
                  <input
                    checked={isSelected}
                    className="mt-1 accent-brand-600"
                    name="demo-answer"
                    onChange={() => setSelectedChoice(choice.id)}
                    type="radio"
                    value={choice.id}
                  />
                  <span className="font-semibold text-brand-700">{String.fromCharCode(65 + index)}.</span>
                  <span>{choice.label}</span>
                </label>
              )
            })}
          </fieldset>

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-ink-subtle">제출 버튼은 예시 안내만 표시하며 답안을 저장하지 않습니다.</p>
            <Button
              disabled={!selectedChoice}
              onClick={() => onNotice('시연 화면입니다. 실제 정답 판정, 풀이 시간 측정, 기록 저장은 구현되지 않았습니다.')}
            >
              예시 답안 제출
            </Button>
          </div>
        </Card>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={() => onNavigate('mistakes')} variant="outline">오답노트 보기</Button>
          <Button onClick={() => onNavigate('review')} variant="ghost">복습 화면 보기</Button>
        </div>
      </div>
    </div>
  )
}
