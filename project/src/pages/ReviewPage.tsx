import { useEffect, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { getReviewSchedules } from '../lib/learningStore'
import { reviewPolicy } from '../lib/reviewSchedule'
import { getQuestionsForSet, getQuestionSets } from '../lib/questionStore'
import type { ReviewOutcome, ReviewSchedule } from '../types/learning.js'
import type { GeneratedQuestion, QuestionSet } from '../types/question.js'
import type { PageActions } from '../types/navigation'

interface ReviewEntry {
  schedule: ReviewSchedule
  question: GeneratedQuestion | undefined
  questionSet: QuestionSet | undefined
}

const outcomeLabels: Record<ReviewOutcome, string> = {
  incorrect: '이전 풀이 오답',
  'correct-slow': `정답 · ${reviewPolicy.fastAnswerThresholdSeconds}초 이상`,
  'correct-fast': `정답 · ${reviewPolicy.fastAnswerThresholdSeconds}초 미만`,
}

function formatReviewDate(value: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function ReviewPage({ onNavigate }: PageActions) {
  const [entries, setEntries] = useState<ReviewEntry[]>([])
  const [dueEntries, setDueEntries] = useState<ReviewEntry[]>([])
  const [upcomingEntries, setUpcomingEntries] = useState<ReviewEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadReviewItems() {
      try {
        const [schedules, questionSets] = await Promise.all([
          getReviewSchedules(),
          getQuestionSets(),
        ])
        const setIds = [...new Set(schedules.map((schedule) => schedule.questionSetId))]
        const questionsBySet = await Promise.all(setIds.map((setId) => getQuestionsForSet(setId)))
        const questionMap = new Map(
          questionsBySet.flatMap((questions) =>
            questions.map((question) => [question.id, question] as const),
          ),
        )
        const setMap = new Map(questionSets.map((set) => [set.id, set]))
        const now = Date.now()
        const reviewEntries = schedules.map((schedule) => ({
          schedule,
          question: questionMap.get(schedule.questionId),
          questionSet: setMap.get(schedule.questionSetId),
        }))

        if (isMounted) {
          setEntries(reviewEntries)
          setDueEntries(
            reviewEntries.filter((entry) => Date.parse(entry.schedule.nextReviewAt) <= now),
          )
          setUpcomingEntries(
            reviewEntries.filter((entry) => Date.parse(entry.schedule.nextReviewAt) > now),
          )
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : '복습 일정을 불러오지 못했습니다.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadReviewItems()
    return () => {
      isMounted = false
    }
  }, [])

  function renderEntries(items: ReviewEntry[], isDue: boolean) {
    return (
      <ul className="space-y-3">
        {items.map(({ schedule, question, questionSet }) => (
          <li key={schedule.questionId}>
            <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-brand-700">
                  {outcomeLabels[schedule.outcome]} · {schedule.intervalDays}일 간격
                </p>
                <h3 className="mt-1 text-sm font-bold text-ink">
                  {question?.prompt ?? '문제 정보를 찾을 수 없습니다.'}
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  {questionSet
                    ? `${questionSet.sourceFileName}${questionSet.sourceDeletedAt ? ' · 원본 자료 삭제됨' : ''}`
                    : '학습자료 정보 없음'} · 예정 {formatReviewDate(schedule.nextReviewAt)}
                </p>
              </div>
              <Button
                className="shrink-0"
                disabled={!question}
                onClick={() => onNavigate('practice', {
                  questionSetId: schedule.questionSetId,
                  questionIds: [schedule.questionId],
                })}
                size="sm"
                variant={isDue ? 'primary' : 'outline'}
              >
                {isDue ? '복습하기' : '미리 풀기'}
                <Icon name="arrow-right" />
              </Button>
            </Card>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="최근 정답 여부와 풀이 시간을 반영해 예정된 문제를 확인합니다."
        eyebrow="학습 공간"
        title="맞춤형 복습"
      />

      <Card className="border-brand-100 bg-brand-50/60 p-4 text-sm leading-6 text-ink-muted">
        현재 복습 기준: 오답은 {reviewPolicy.incorrectIntervalDays}일 후, 정답 후 {reviewPolicy.fastAnswerThresholdSeconds}초 이상 걸리면 {reviewPolicy.slowCorrectIntervalDays}일 후, 그보다 빠르면 {reviewPolicy.fastCorrectIntervalDays}일 후에 다시 제안합니다.
      </Card>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <Card className="p-6 text-sm text-ink-muted" role="status">복습 일정을 불러오는 중입니다...</Card>
      ) : entries.length === 0 ? (
        <Card className="mx-auto max-w-2xl p-8 text-center sm:p-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-violet-600">
            <Icon name="rotate" />
          </span>
          <h2 className="mt-4 text-base font-bold">복습할 문제가 없습니다.</h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            문제를 풀면 정답 여부와 풀이 시간을 바탕으로 복습 일정이 만들어집니다.
          </p>
          <Button className="mt-5" onClick={() => onNavigate('practice')}>
            문제 풀이로 이동
            <Icon name="arrow-right" />
          </Button>
        </Card>
      ) : (
        <div className="space-y-7">
          <section aria-labelledby="due-review-title">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-bold" id="due-review-title">복습할 문제</h2>
                <p className="mt-1 text-xs text-ink-muted">예정일이 되었거나 지난 문제 {dueEntries.length}개</p>
              </div>
            </div>
            {dueEntries.length > 0 ? (
              renderEntries(dueEntries, true)
            ) : (
              <p className="rounded-2xl border border-dashed border-line bg-white p-5 text-sm text-ink-muted">
                지금 복습할 문제는 없습니다. 다음 예정일까지 학습을 이어가세요.
              </p>
            )}
          </section>

          {upcomingEntries.length > 0 && (
            <section aria-labelledby="upcoming-review-title">
              <div className="mb-3">
                <h2 className="text-base font-bold" id="upcoming-review-title">다가오는 복습</h2>
                <p className="mt-1 text-xs text-ink-muted">예정된 복습 문제 {upcomingEntries.length}개</p>
              </div>
              {renderEntries(upcomingEntries, false)}
            </section>
          )}
        </div>
      )}
    </div>
  )
}
