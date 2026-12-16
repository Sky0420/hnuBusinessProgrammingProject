import { useEffect, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { getLearningAttempts } from '../lib/learningStore'
import { getQuestionsForSet, getQuestionSets } from '../lib/questionStore'
import type { LearningAttempt } from '../types/learning.js'
import type { PageActions } from '../types/navigation'

interface DailyActivity {
  key: string
  label: string
  attempts: number
  correct: number
}

interface StatisticsData {
  attempts: LearningAttempt[]
  questionCount: number
}

function localDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDuration(seconds: number): string {
  const totalMinutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  if (totalMinutes === 0) {
    return `${remainingSeconds}초`
  }
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return hours > 0 ? `${hours}시간 ${minutes}분` : `${minutes}분 ${remainingSeconds}초`
}

function buildDailyActivity(attempts: LearningAttempt[]): DailyActivity[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - index))
    return {
      key: localDateKey(date),
      label: new Intl.DateTimeFormat('ko-KR', { month: 'numeric', day: 'numeric' }).format(date),
      attempts: 0,
      correct: 0,
    }
  })
  const activityByDate = new Map(days.map((day) => [day.key, day]))

  for (const attempt of attempts) {
    const day = activityByDate.get(localDateKey(new Date(attempt.attemptedAt)))
    if (day) {
      day.attempts += 1
      if (attempt.isCorrect) {
        day.correct += 1
      }
    }
  }

  return days
}

export function StatisticsPage({ onNavigate }: PageActions) {
  const [data, setData] = useState<StatisticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadStatistics() {
      try {
        const [attempts, questionSets] = await Promise.all([
          getLearningAttempts(),
          getQuestionSets(),
        ])
        const questionCounts = await Promise.all(
          questionSets.map(async (set) => (await getQuestionsForSet(set.id)).length),
        )

        if (isMounted) {
          setData({
            attempts,
            questionCount: questionCounts.reduce((total, count) => total + count, 0),
          })
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : '학습 통계를 불러오지 못했습니다.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadStatistics()
    return () => {
      isMounted = false
    }
  }, [])

  const attempts = data?.attempts ?? []
  const correctCount = attempts.filter((attempt) => attempt.isCorrect).length
  const accuracy = attempts.length === 0 ? 0 : Math.round((correctCount / attempts.length) * 100)
  const uniqueQuestions = new Set(attempts.map((attempt) => attempt.questionId)).size
  const totalElapsedSeconds = attempts.reduce((total, attempt) => total + attempt.elapsedSeconds, 0)
  const dailyActivity = buildDailyActivity(attempts)
  const maxDailyAttempts = Math.max(1, ...dailyActivity.map((day) => day.attempts))
  const progress = data && data.questionCount > 0
    ? Math.min(100, Math.round((uniqueQuestions / data.questionCount) * 100))
    : 0

  return (
    <div className="space-y-6">
      <PageHeader
        action={<Button onClick={() => onNavigate('dashboard')} variant="outline">대시보드로</Button>}
        description="브라우저에 저장된 실제 풀이 이력으로 학습량과 정답률을 확인합니다."
        eyebrow="학습 리포트"
        title="학습 통계"
      />

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <Card className="p-6 text-sm text-ink-muted" role="status">학습 기록을 집계하는 중입니다...</Card>
      ) : attempts.length === 0 ? (
        <Card className="mx-auto max-w-2xl p-8 text-center sm:p-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <Icon name="chart" />
          </span>
          <h2 className="mt-4 text-base font-bold">표시할 학습 기록이 없습니다.</h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            문제를 풀면 풀이 수, 정답률, 학습 시간과 최근 7일 학습량이 집계됩니다.
          </p>
          <Button className="mt-5" onClick={() => onNavigate('practice')}>
            문제 풀이로 이동
            <Icon name="arrow-right" />
          </Button>
        </Card>
      ) : (
        <>
          <section aria-label="학습 요약" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="p-5">
              <p className="text-sm text-ink-muted">총 풀이 수</p>
              <p className="mt-2 text-2xl font-bold text-ink">{attempts.length}</p>
              <p className="mt-1 text-xs text-ink-subtle">답안을 제출한 횟수</p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-ink-muted">정답률</p>
              <p className="mt-2 text-2xl font-bold text-ink">{accuracy}%</p>
              <p className="mt-1 text-xs text-ink-subtle">{correctCount} / {attempts.length} 정답</p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-ink-muted">풀이한 문제</p>
              <p className="mt-2 text-2xl font-bold text-ink">{uniqueQuestions}</p>
              <p className="mt-1 text-xs text-ink-subtle">
                전체 {data?.questionCount ?? 0}문제 중 {progress}% 경험
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-ink-muted">누적 풀이 시간</p>
              <p className="mt-2 text-2xl font-bold text-ink">{formatDuration(totalElapsedSeconds)}</p>
              <p className="mt-1 text-xs text-ink-subtle">제출된 풀이 기록 합계</p>
            </Card>
          </section>

          <Card className="p-5 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">최근 7일 학습량</h2>
                <p className="mt-1 text-xs text-ink-muted">날짜별 답안 제출 수와 정답 수</p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon name="chart" />
              </span>
            </div>
            <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-4">
              {dailyActivity.map((day) => (
                <div className="flex min-w-0 flex-col items-center gap-2" key={day.key}>
                  <span className="text-xs font-semibold text-ink">{day.attempts}</span>
                  <div
                    aria-label={`${day.label}: ${day.attempts}회 중 ${day.correct}회 정답`}
                    className="flex h-28 w-full flex-col justify-end overflow-hidden rounded-t-lg bg-page"
                    role="img"
                  >
                    <div
                      className="w-full bg-brand-500"
                      style={{ height: `${(day.correct / maxDailyAttempts) * 96}px` }}
                    />
                    <div
                      className="w-full bg-brand-200"
                      style={{ height: `${((day.attempts - day.correct) / maxDailyAttempts) * 96}px` }}
                    />
                  </div>
                  <span className="truncate text-[10px] text-ink-muted sm:text-xs">{day.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
