import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { demoMaterials } from '../data/demoData'
import type { PageActions } from '../types/navigation'

const fieldClassName =
  'min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100'

export function GenerationPage({ onNotice, onNavigate }: PageActions) {
  const [questionType, setQuestionType] = useState('객관식')
  const [questionCount, setQuestionCount] = useState('5')
  const [difficulty, setDifficulty] = useState('보통')

  return (
    <div className="space-y-6">
      <PageHeader
        description="자료와 문제 생성 옵션을 선택하는 화면입니다. 현재 선택값은 전송되지 않습니다."
        eyebrow="학습 공간 · 시연 데이터"
        title="AI 문제 생성"
      />

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5 sm:p-7">
          <div>
            <h2 className="text-base font-bold">생성 옵션</h2>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              선택 항목은 화면 확인을 위한 임시 예시이며 실제 생성 설정으로 확정된 값이 아닙니다.
            </p>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-ink" htmlFor="source-material">
              학습자료
              <select className={fieldClassName} defaultValue={demoMaterials[0].id} id="source-material">
                {demoMaterials.map((material) => (
                  <option key={material.id} value={material.id}>{material.name} · 예시</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-ink" htmlFor="question-type">
              문제 유형
              <select className={fieldClassName} id="question-type" onChange={(event) => setQuestionType(event.target.value)} value={questionType}>
                <option>객관식</option>
                <option>OX</option>
                <option>단답형</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-ink" htmlFor="question-count">
              문항 수 · 임시 선택값
              <select className={fieldClassName} id="question-count" onChange={(event) => setQuestionCount(event.target.value)} value={questionCount}>
                <option value="5">5문제</option>
                <option value="10">10문제</option>
                <option value="15">15문제</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-ink" htmlFor="question-difficulty">
              난이도 · 임시 선택값
              <select className={fieldClassName} id="question-difficulty" onChange={(event) => setDifficulty(event.target.value)} value={difficulty}>
                <option>쉬움</option>
                <option>보통</option>
                <option>어려움</option>
              </select>
            </label>
          </div>
          <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-ink-subtle">AI API 호출 및 문제 저장은 연결되어 있지 않습니다.</p>
            <Button onClick={() => onNotice('시연 화면입니다. 실제 AI 요청이나 문제 생성은 실행되지 않았습니다.')}>
              <Icon name="sparkles" />
              생성 화면 미리보기
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col justify-between bg-gradient-to-br from-brand-50 to-white p-5 sm:p-7">
          <div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand-600 shadow-card">
              <Icon name="sparkles" />
            </span>
            <h2 className="mt-5 text-lg font-bold">자료에서 문제까지</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              실제 기능이 연결되면 선택한 자료와 옵션을 기반으로 문제를 만들 수 있도록 설계할 예정입니다.
            </p>
          </div>
          <div className="mt-6 space-y-3 rounded-2xl border border-white bg-white/80 p-4">
            <div className="flex items-center gap-3 text-sm">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">1</span>
              <span className="font-medium">학습자료 선택</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">2</span>
              <span className="font-medium">{questionType} · {questionCount}문제 · {difficulty}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-ink-muted">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-page text-xs font-bold">3</span>
              <span>문제 풀이 화면으로 이동</span>
            </div>
          </div>
          <Button className="mt-5 w-full" onClick={() => onNavigate('practice')} variant="outline">
            문제 풀이 화면 보기
            <Icon name="arrow-right" />
          </Button>
        </Card>
      </div>
    </div>
  )
}
