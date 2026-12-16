import { useEffect, useRef, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { isAnswerCorrect, type SubmittedAnswer } from '../lib/answerGrading'
import { saveLearningRecord } from '../lib/learningStore'
import { getQuestionSets, getQuestionsForSet } from '../lib/questionStore'
import { createReviewSchedule } from '../lib/reviewSchedule'
import type { LearningAttempt, ReviewSchedule } from '../types/learning.js'
import type { GeneratedQuestion, QuestionSet } from '../types/question.js'
import type { PageActions } from '../types/navigation'

interface PracticePageProps extends PageActions {
  initialQuestionIds?: string[]
  initialSetId?: string
}

interface AnswerResult {
  answer: SubmittedAnswer
  correct: boolean
}

function answerLabel(question: GeneratedQuestion): string {
  if (question.type === 'multiple_choice') {
    return question.choices.find((choice) => choice.id === question.correctOptionId)?.text ?? '정답 정보 없음'
  }
  if (question.type === 'true_false') {
    return question.correctAnswer ? '참' : '거짓'
  }
  return question.correctAnswer
}

export function PracticePage({
  initialQuestionIds,
  initialSetId,
  onNavigate,
}: PracticePageProps) {
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([])
  const [selectedSetId, setSelectedSetId] = useState('')
  const [activeQuestionIds, setActiveQuestionIds] = useState(initialQuestionIds)
  const [loadedQuestionSet, setLoadedQuestionSet] = useState<{
    setId: string
    questions: GeneratedQuestion[]
  } | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answerResult, setAnswerResult] = useState<AnswerResult | null>(null)
  const [shortAnswer, setShortAnswer] = useState('')
  const [score, setScore] = useState(0)
  const [showSummary, setShowSummary] = useState(false)
  const [isLoadingSets, setIsLoadingSets] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [questionLoadError, setQuestionLoadError] = useState<string | null>(null)
  const [isSavingAttempt, setIsSavingAttempt] = useState(false)
  const [pendingRecord, setPendingRecord] = useState<{
    attempt: LearningAttempt
    schedule: ReviewSchedule
  } | null>(null)
  const [attemptSaveError, setAttemptSaveError] = useState<string | null>(null)
  const questionStartedAt = useRef<number | null>(null)
  const saveLock = useRef(false)

  const selectedSet = questionSets.find((set) => set.id === selectedSetId)
  const storedQuestions = loadedQuestionSet?.setId === selectedSetId
    ? loadedQuestionSet.questions
    : []
  const questions = activeQuestionIds?.length
    ? storedQuestions.filter((question) => activeQuestionIds.includes(question.id))
    : storedQuestions
  const isLoadingQuestions = Boolean(
    selectedSetId && loadedQuestionSet?.setId !== selectedSetId && !questionLoadError,
  )
  const currentQuestion = questions[currentIndex]
  const currentQuestionId = currentQuestion?.id

  useEffect(() => {
    let isMounted = true

    async function loadSets() {
      try {
        const sets = await getQuestionSets()
        if (isMounted) {
          setQuestionSets(sets)
          setSelectedSetId((current) =>
            current ||
            (initialSetId && sets.some((set) => set.id === initialSetId) ? initialSetId : '') ||
            sets[0]?.id ||
            '',
          )
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(error instanceof Error ? error.message : '저장된 문제 세트를 불러오지 못했습니다.')
        }
      } finally {
        if (isMounted) {
          setIsLoadingSets(false)
        }
      }
    }

    void loadSets()
    return () => {
      isMounted = false
    }
  }, [initialSetId])

  useEffect(() => {
    questionStartedAt.current = currentQuestionId ? Date.now() : null
  }, [currentQuestionId])

  useEffect(() => {
    if (!selectedSetId) {
      return
    }

    let isMounted = true
    getQuestionsForSet(selectedSetId)
      .then((storedQuestions) => {
        if (isMounted) {
          setLoadedQuestionSet({ setId: selectedSetId, questions: storedQuestions })
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setQuestionLoadError(error instanceof Error ? error.message : '문제를 불러오지 못했습니다.')
        }
      })

    return () => {
      isMounted = false
    }
  }, [selectedSetId])

  async function persistLearningRecord(
    record: { attempt: LearningAttempt; schedule: ReviewSchedule } | null,
  ): Promise<void> {
    if (!record || saveLock.current) {
      return
    }

    saveLock.current = true
    setIsSavingAttempt(true)
    setAttemptSaveError(null)
    try {
      await saveLearningRecord(record.attempt, record.schedule)
      setPendingRecord((current) =>
        current?.attempt.id === record.attempt.id ? null : current,
      )
    } catch (error) {
      setAttemptSaveError(
        error instanceof Error ? error.message : '풀이 기록과 복습 일정을 저장하지 못했습니다.',
      )
    } finally {
      saveLock.current = false
      setIsSavingAttempt(false)
    }
  }

  async function submitAnswer(answer: SubmittedAnswer): Promise<void> {
    if (!currentQuestion || answerResult || saveLock.current) {
      return
    }

    const attemptedAt = new Date().toISOString()
    const elapsedSeconds = Math.max(
      0,
      Math.round((Date.now() - (questionStartedAt.current ?? Date.now())) / 1000),
    )
    const attempt: LearningAttempt = {
      id: crypto.randomUUID(),
      questionId: currentQuestion.id,
      questionSetId: currentQuestion.setId,
      answer,
      isCorrect: isAnswerCorrect(currentQuestion, answer),
      elapsedSeconds,
      attemptedAt,
    }
    const schedule = createReviewSchedule(attempt)

    setAnswerResult({ answer, correct: attempt.isCorrect })
    if (attempt.isCorrect) {
      setScore((current) => current + 1)
    }
    const record = { attempt, schedule }
    setPendingRecord(record)
    await persistLearningRecord(record)
  }

  function goToNextQuestion(): void {
    if (!answerResult) {
      return
    }
    if (currentIndex >= questions.length - 1) {
      setShowSummary(true)
      return
    }

    setCurrentIndex((current) => current + 1)
    setAnswerResult(null)
    setShortAnswer('')
  }

  function restartPractice(): void {
    setCurrentIndex(0)
    setAnswerResult(null)
    setShortAnswer('')
    setScore(0)
    setShowSummary(false)
  }

  function changeQuestionSet(setId: string): void {
    setSelectedSetId(setId)
    setActiveQuestionIds(undefined)
    setCurrentIndex(0)
    setAnswerResult(null)
    setShortAnswer('')
    setScore(0)
    setShowSummary(false)
    setQuestionLoadError(null)
  }

  function choiceStyle(choiceId: string): string {
    if (!answerResult || currentQuestion?.type !== 'multiple_choice') {
      return 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50'
    }
    if (choiceId === currentQuestion.correctOptionId) {
      return 'border-emerald-300 bg-emerald-50 text-emerald-900'
    }
    if (answerResult.answer === choiceId) {
      return 'border-rose-300 bg-rose-50 text-rose-900'
    }
    return 'border-line bg-white text-ink-muted'
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="저장된 문제 세트를 풀고, 답을 선택한 뒤 정답과 해설을 확인하세요."
        eyebrow="학습 공간"
        title="문제 풀이"
      />

      {(loadError || questionLoadError) && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
        {loadError || questionLoadError}
        </div>
      )}

      {isLoadingSets ? (
        <Card className="p-6 text-sm text-ink-muted" role="status">
          저장된 문제 세트를 불러오는 중입니다...
        </Card>
      ) : questionSets.length === 0 ? (
        <Card className="mx-auto max-w-2xl p-8 text-center sm:p-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <Icon name="pencil" />
          </span>
          <h2 className="mt-4 text-base font-bold">풀이할 문제 세트가 없습니다.</h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            문제 생성 화면에서 자료를 바탕으로 문제 세트를 준비한 뒤 풀이를 시작할 수 있습니다.
          </p>
          <Button className="mt-5" onClick={() => onNavigate('generation')}>
            문제 생성 화면으로
            <Icon name="arrow-right" />
          </Button>
        </Card>
      ) : (
        <div className="space-y-5">
          <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <label className="grid gap-2 text-sm font-medium text-ink sm:min-w-0 sm:flex-1" htmlFor="practice-question-set">
              문제 세트
              <select
                className="min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
                id="practice-question-set"
                onChange={(event) => changeQuestionSet(event.target.value)}
                disabled={Boolean(pendingRecord) || isSavingAttempt}
                value={selectedSetId}
              >
                {questionSets.map((set) => (
                  <option key={set.id} value={set.id}>
                    {set.sourceFileName} · {set.questionCount}문제
                  </option>
                ))}
              </select>
            </label>
            {selectedSet && (
              <p className="text-sm text-ink-muted">
                {selectedSet.sourceFileName} · {questions.length}문제
              </p>
            )}
          </Card>

          {isLoadingQuestions ? (
            <Card className="p-6 text-sm text-ink-muted" role="status">
              문제를 불러오는 중입니다...
            </Card>
          ) : questions.length === 0 ? (
            <Card className="p-6 text-sm text-ink-muted">
              이 문제 세트에 저장된 문항이 없습니다.
            </Card>
          ) : showSummary ? (
            <Card className="mx-auto max-w-2xl p-8 text-center sm:p-10">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Icon name="check" />
              </span>
              <h2 className="mt-4 text-xl font-bold">풀이를 마쳤습니다.</h2>
              <p className="mt-2 text-ink-muted">
                {questions.length}문제 중 <strong className="text-ink">{score}문제</strong>를 맞혔습니다.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Button onClick={restartPractice}>다시 풀기</Button>
                <Button onClick={() => onNavigate(activeQuestionIds?.length ? 'review' : 'generation')} variant="outline">
                  {activeQuestionIds?.length ? '복습 목록으로' : '문제 세트 보기'}
                </Button>
              </div>
            </Card>
          ) : currentQuestion ? (
            <Card className="mx-auto max-w-3xl p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  문제 {currentIndex + 1} / {questions.length}
                </span>
                <span className="text-sm text-ink-muted">현재 점수 {score}</span>
              </div>

              <h2 className="mt-5 text-lg font-bold leading-7 text-ink sm:text-xl">
                {currentQuestion.prompt}
              </h2>

              {currentQuestion.type === 'multiple_choice' && (
                <div className="mt-5 space-y-3">
                  {currentQuestion.choices.map((choice, index) => (
                    <button
                      aria-pressed={answerResult?.answer === choice.id}
                      className={`flex min-h-12 w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-default ${choiceStyle(choice.id)}`}
                      disabled={Boolean(answerResult)}
                      key={choice.id}
                      onClick={() => submitAnswer(choice.id)}
                      type="button"
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-xs font-semibold">
                        {index + 1}
                      </span>
                      <span>{choice.text}</span>
                    </button>
                  ))}
                </div>
              )}

              {currentQuestion.type === 'true_false' && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {([true, false] as const).map((value) => {
                    const isCorrectChoice = answerResult !== null && value === currentQuestion.correctAnswer
                    const isSelectedWrongChoice = answerResult?.answer === value && !answerResult.correct
                    const style = isCorrectChoice
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : isSelectedWrongChoice
                        ? 'border-rose-300 bg-rose-50 text-rose-900'
                        : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50'

                    return (
                      <button
                        aria-pressed={answerResult?.answer === value}
                        className={`min-h-14 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-default ${style}`}
                        disabled={Boolean(answerResult)}
                        key={String(value)}
                        onClick={() => submitAnswer(value)}
                        type="button"
                      >
                        {value ? '참' : '거짓'}
                      </button>
                    )
                  })}
                </div>
              )}

              {currentQuestion.type === 'short_answer' && (
                <form
                  className="mt-5 space-y-3"
                  onSubmit={(event) => {
                    event.preventDefault()
                    submitAnswer(shortAnswer)
                  }}
                >
                  <label className="grid gap-2 text-sm font-medium text-ink" htmlFor="short-answer">
                    답안
                    <input
                      autoComplete="off"
                      className="min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:bg-page"
                      disabled={Boolean(answerResult)}
                      id="short-answer"
                      onChange={(event) => setShortAnswer(event.target.value)}
                      value={shortAnswer}
                    />
                  </label>
                  <Button disabled={!shortAnswer.trim() || Boolean(answerResult)} type="submit">
                    정답 확인
                  </Button>
                </form>
              )}

              {answerResult && (
                <div
                  className={`mt-5 rounded-2xl border p-4 ${
                    answerResult.correct
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-rose-200 bg-rose-50 text-rose-900'
                  }`}
                  role="status"
                >
                  <p className="font-bold">{answerResult.correct ? '정답입니다!' : '오답입니다.'}</p>
                  {!answerResult.correct && (
                    <p className="mt-1 text-sm">정답: {answerLabel(currentQuestion)}</p>
                  )}
                  <p className="mt-2 text-sm leading-6">{currentQuestion.explanation}</p>
                </div>
              )}

              {isSavingAttempt && (
                <p className="mt-3 text-sm text-ink-muted" role="status">
                  풀이 기록과 복습 일정을 저장하고 있습니다...
                </p>
              )}
              {attemptSaveError && pendingRecord && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
                  <p>{attemptSaveError}</p>
                  <Button
                    className="mt-3"
                    disabled={isSavingAttempt}
                    onClick={() => void persistLearningRecord(pendingRecord)}
                    size="sm"
                  >
                    저장 다시 시도
                  </Button>
                </div>
              )}

              {answerResult && (
                <div className="mt-5 flex justify-end">
                  <Button
                    disabled={isSavingAttempt || Boolean(pendingRecord)}
                    onClick={goToNextQuestion}
                  >
                    {currentIndex === questions.length - 1 ? '결과 보기' : '다음 문제'}
                    <Icon name="arrow-right" />
                  </Button>
                </div>
              )}
            </Card>
          ) : null}
        </div>
      )}
    </div>
  )
}
