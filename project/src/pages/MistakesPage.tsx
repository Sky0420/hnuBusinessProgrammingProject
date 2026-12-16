import { useEffect, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { getLearningAttempts } from '../lib/learningStore'
import { getQuestionsForSet, getQuestionSets } from '../lib/questionStore'
import type { LearningAttempt } from '../types/learning.js'
import type { GeneratedQuestion, QuestionSet } from '../types/question.js'
import type { PageActions } from '../types/navigation'

interface MistakeEntry {
  attempt: LearningAttempt
  question: GeneratedQuestion | undefined
  questionSet: QuestionSet | undefined
}

function answerLabel(question: GeneratedQuestion | undefined, answer: string | boolean): string {
  if (typeof answer === 'boolean') {
    return answer ? '참' : '거짓'
  }
  if (question?.type === 'multiple_choice') {
    return question.choices.find((choice) => choice.id === answer)?.text ?? '선택한 답을 확인할 수 없습니다.'
  }
  return answer
}

function correctAnswerLabel(question: GeneratedQuestion | undefined): string {
  if (!question) {
    return '문제 정보를 불러올 수 없습니다.'
  }
  if (question.type === 'multiple_choice') {
    return question.choices.find((choice) => choice.id === question.correctOptionId)?.text ?? '정답 정보 없음'
  }
  if (question.type === 'true_false') {
    return question.correctAnswer ? '참' : '거짓'
  }
  return question.correctAnswer
}

function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}초`
  }
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return remainingSeconds ? `${minutes}분 ${remainingSeconds}초` : `${minutes}분`
}

export function MistakesPage({ onNavigate }: PageActions) {
  const [entries, setEntries] = useState<MistakeEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadMistakes() {
      try {
        const [attempts, questionSets] = await Promise.all([
          getLearningAttempts(),
          getQuestionSets(),
        ])
        const mistakeAttempts = attempts.filter((attempt) => !attempt.isCorrect)
        const setIds = [...new Set(mistakeAttempts.map((attempt) => attempt.questionSetId))]
        const questionsBySet = await Promise.all(setIds.map((setId) => getQuestionsForSet(setId)))
        const questionMap = new Map(
          questionsBySet.flatMap((questions) =>
            questions.map((question) => [question.id, question] as const),
          ),
        )
        const setMap = new Map(questionSets.map((set) => [set.id, set]))

        if (isMounted) {
          setEntries(mistakeAttempts.map((attempt) => ({
            attempt,
            question: questionMap.get(attempt.questionId),
            questionSet: setMap.get(attempt.questionSetId),
          })))
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : '오답 기록을 불러오지 못했습니다.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadMistakes()
    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        description="틀린 답안을 제출한 기록과 문제 해설을 확인할 수 있습니다."
        eyebrow="학습 공간"
        title="오답노트"
      />

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <Card className="p-6 text-sm text-ink-muted" role="status">오답 기록을 불러오는 중입니다...</Card>
      ) : entries.length === 0 ? (
        <Card className="mx-auto max-w-2xl p-8 text-center sm:p-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">
            <Icon name="book" />
          </span>
          <h2 className="mt-4 text-base font-bold">저장된 오답이 없습니다.</h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            문제를 풀고 오답을 제출하면 해당 풀이 기록이 여기에 표시됩니다.
          </p>
          <Button className="mt-5" onClick={() => onNavigate('practice')}>
            문제 풀이로 이동
            <Icon name="arrow-right" />
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">{entries.length}개의 오답 풀이 기록</p>
          {entries.map(({ attempt, question, questionSet }) => (
            <Card className="p-5 sm:p-6" key={attempt.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-rose-700">
                    오답 · {new Intl.DateTimeFormat('ko-KR', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(attempt.attemptedAt))}
                  </p>
                  <h2 className="mt-2 text-base font-bold text-ink">
                    {question?.prompt ?? '문제 정보를 찾을 수 없습니다.'}
                  </h2>
                  <p className="mt-1 text-xs text-ink-muted">
                    {questionSet?.sourceFileName ?? '학습자료 정보 없음'} · 풀이 시간 {formatDuration(attempt.elapsedSeconds)}
                  </p>
                </div>
                <Button
                  disabled={!question}
                  onClick={() => onNavigate('practice', {
                    questionSetId: attempt.questionSetId,
                    questionIds: [attempt.questionId],
                  })}
                  size="sm"
                  variant="outline"
                >
                  다시 풀기
                </Button>
              </div>

              {question && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900">
                    <p className="text-xs font-semibold">내가 제출한 답</p>
                    <p className="mt-1">{answerLabel(question, attempt.answer)}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
                    <p className="text-xs font-semibold">정답</p>
                    <p className="mt-1">{correctAnswerLabel(question)}</p>
                  </div>
                </div>
              )}

              {question && (
                <div className="mt-4 border-t border-line pt-4">
                  <p className="text-sm font-semibold text-ink">해설</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-ink-muted">
                    {question.explanation}
                  </p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
