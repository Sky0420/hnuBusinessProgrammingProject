import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import {
  QuestionGenerationApiError,
  requestGeneratedQuestions,
} from '../lib/questionGenerationApi'
import { getStoredMaterial } from '../lib/studyMaterialStore'
import { resolveQuestionGenerationMode } from '../lib/questionGenerationMode'
import {
  getQuestionSets,
  getQuestionsForSet,
  saveQuestionGeneration,
} from '../lib/questionStore'
import {
  createWeekSevenSampleQuestions,
  weekSevenSampleSetId,
} from '../lib/weekSevenSampleQuestions'
import type { StudyMaterialsState } from '../hooks/useStudyMaterials'
import type {
  GeneratedQuestion,
  QuestionDifficulty,
  QuestionGenerationRequest,
  QuestionSet,
  QuestionType,
} from '../types/question'
import type { PageActions } from '../types/navigation'

interface GenerationPageProps extends Pick<PageActions, 'onNavigate'> {
  materials: StudyMaterialsState['materials']
  materialsLoading: boolean
  materialsError: string | null
}

type GenerationStatus = 'idle' | 'generating' | 'saving' | 'complete' | 'failed'

interface PendingGeneration {
  questionSet: QuestionSet
  questions: GeneratedQuestion[]
}

const fieldClassName =
  'min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-page'

const questionTypeLabels: Record<QuestionType, string> = {
  multiple_choice: '객관식',
  true_false: 'OX',
  short_answer: '단답형',
}

const difficultyLabels: Record<QuestionDifficulty, string> = {
  easy: '쉬움',
  medium: '보통',
  hard: '어려움',
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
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

export function GenerationPage({
  materials,
  materialsLoading,
  materialsError,
  onNavigate,
}: GenerationPageProps) {
  const [materialId, setMaterialId] = useState('')
  const [questionType, setQuestionType] = useState<QuestionType>('multiple_choice')
  const [questionCount, setQuestionCount] = useState<5 | 10 | 20>(5)
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('medium')
  const [hasConfirmedDataTransfer, setHasConfirmedDataTransfer] = useState(false)
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>('idle')
  const [generationError, setGenerationError] = useState<string | null>(null)
  const [pendingGeneration, setPendingGeneration] = useState<PendingGeneration | null>(null)
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([])
  const [selectedSetId, setSelectedSetId] = useState('')
  const [loadedQuestions, setLoadedQuestions] = useState<{
    setId: string
    questions: GeneratedQuestion[]
  } | null>(null)
  const [selectedQuestionId, setSelectedQuestionId] = useState('')
  const [isLoadingSets, setIsLoadingSets] = useState(true)
  const [setsError, setSetsError] = useState<string | null>(null)
  const [sampleLoadStatus, setSampleLoadStatus] = useState<'idle' | 'loading' | 'complete'>('idle')
  const [sampleLoadError, setSampleLoadError] = useState<string | null>(null)
  const requestController = useRef<AbortController | null>(null)
  const generationLock = useRef(false)
  const sampleLoadLock = useRef(false)
  const generationMode = resolveQuestionGenerationMode(
    import.meta.env.VITE_QUESTION_GENERATION_MODE,
  )
  const isLiveMode = generationMode === 'live'

  const availableMaterials = useMemo(
    () => materials.filter((material) => material.status === 'completed'),
    [materials],
  )
  const weekSevenMaterial = availableMaterials.find((material) => material.fileName === '7주차_교안.pdf')
  const selectedMaterialId = availableMaterials.some((material) => material.id === materialId)
    ? materialId
    : availableMaterials[0]?.id ?? ''
  const selectedMaterial = availableMaterials.find((material) => material.id === selectedMaterialId)
  const selectedSet = questionSets.find((set) => set.id === selectedSetId)
  const questions = loadedQuestions?.setId === selectedSetId ? loadedQuestions.questions : []
  const selectedQuestion = questions.find((question) => question.id === selectedQuestionId)
    ?? questions[0]
  const isBusy = generationStatus === 'generating' || generationStatus === 'saving'

  useEffect(() => {
    let isMounted = true

    async function loadQuestionSets() {
      try {
        const storedSets = await getQuestionSets()
        if (isMounted) {
          setQuestionSets(storedSets)
          setSelectedSetId((current) => current || storedSets[0]?.id || '')
        }
      } catch (error) {
        if (isMounted) {
          setSetsError(error instanceof Error ? error.message : '저장된 문제 세트를 불러오지 못했습니다.')
        }
      } finally {
        if (isMounted) {
          setIsLoadingSets(false)
        }
      }
    }

    void loadQuestionSets()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => () => requestController.current?.abort(), [])

  useEffect(() => {
    let isMounted = true
    if (!selectedSetId) {
      return
    }

    getQuestionsForSet(selectedSetId)
      .then((storedQuestions) => {
        if (isMounted) {
          setLoadedQuestions({ setId: selectedSetId, questions: storedQuestions })
          setSelectedQuestionId((current) =>
            storedQuestions.some((question) => question.id === current)
              ? current
              : storedQuestions[0]?.id ?? '',
          )
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setSetsError(error instanceof Error ? error.message : '문제 내용을 불러오지 못했습니다.')
        }
      })

    return () => {
      isMounted = false
    }
  }, [selectedSetId])

  async function persistGeneration(pending: PendingGeneration): Promise<void> {
    setGenerationStatus('saving')
    setGenerationError(null)

    try {
      const savedSet = await saveQuestionGeneration(pending.questionSet, pending.questions)
      setQuestionSets((current) => [
        savedSet,
        ...current.filter((set) => set.id !== savedSet.id),
      ])
      setPendingGeneration(null)
      setSelectedSetId(savedSet.id)
      setLoadedQuestions({ setId: savedSet.id, questions: pending.questions })
      setSelectedQuestionId(pending.questions[0]?.id ?? '')
      setGenerationStatus('complete')
    } catch (error) {
      setPendingGeneration(pending)
      setGenerationStatus('failed')
      setGenerationError(
        error instanceof Error
          ? `${error.message} AI를 다시 호출하지 않고 저장만 재시도할 수 있습니다.`
          : '문제를 이 브라우저에 저장하지 못했습니다. 저장만 다시 시도해 주세요.',
      )
    }
  }

  async function openWeekSevenSampleSet(): Promise<void> {
    if (sampleLoadLock.current) {
      return
    }

    sampleLoadLock.current = true
    setSampleLoadStatus('loading')
    setSampleLoadError(null)

    try {
      if (!weekSevenMaterial) {
        throw new Error('7주차 교안 PDF가 없습니다. 학습자료 화면에서 먼저 등록해 주세요.')
      }

      const latestMaterial = await getStoredMaterial(weekSevenMaterial.id)
      if (!latestMaterial || latestMaterial.status !== 'completed') {
        throw new Error('7주차 교안의 텍스트 추출이 완료되지 않았습니다.')
      }

      const storedSets = await getQuestionSets()
      let sampleSet = storedSets.find(
        (set) => set.id === weekSevenSampleSetId && set.materialId === latestMaterial.id,
      )
      let sampleQuestions = sampleSet ? await getQuestionsForSet(sampleSet.id) : []

      if (
        !sampleSet ||
        sampleSet.questionCount !== 5 ||
        sampleQuestions.length !== 5
      ) {
        const questionSet: QuestionSet = {
          id: weekSevenSampleSetId,
          materialId: latestMaterial.id,
          sourceFileName: latestMaterial.fileName,
          sourceDeletedAt: null,
          createdAt: new Date().toISOString(),
          settings: {
            questionType: 'multiple_choice',
            count: 5,
            difficulty: 'medium',
          },
          questionCount: 5,
        }
        sampleQuestions = createWeekSevenSampleQuestions(questionSet.id)
        sampleSet = await saveQuestionGeneration(questionSet, sampleQuestions)
      }

      setQuestionSets((current) => [
        sampleSet,
        ...current.filter((set) => set.id !== sampleSet.id),
      ])
      setSelectedSetId(sampleSet.id)
      setLoadedQuestions({ setId: sampleSet.id, questions: sampleQuestions })
      setSelectedQuestionId(sampleQuestions[0]?.id ?? '')
      setSampleLoadStatus('complete')
    } catch (error) {
      setSampleLoadStatus('idle')
      setSampleLoadError(
        error instanceof Error ? error.message : '문제 세트를 불러오지 못했습니다.',
      )
    } finally {
      sampleLoadLock.current = false
    }
  }

  async function generateQuestions(): Promise<void> {
    if (!isLiveMode) {
      return
    }
    if (generationLock.current) {
      return
    }
    setGenerationError(null)
    if (!hasConfirmedDataTransfer) {
      setGenerationError('외부 AI 전송 안내를 확인한 뒤 동의해 주세요.')
      return
    }
    if (!selectedMaterial) {
      setGenerationError('텍스트 추출이 완료된 학습자료를 먼저 선택해 주세요.')
      return
    }

    generationLock.current = true
    setGenerationStatus('generating')
    setHasConfirmedDataTransfer(false)
    const controller = new AbortController()
    requestController.current = controller

    try {
      const latestMaterial = await getStoredMaterial(selectedMaterial.id)
      if (!latestMaterial || latestMaterial.status !== 'completed') {
        throw new Error('선택한 학습자료를 찾을 수 없거나 텍스트 추출이 완료되지 않았습니다.')
      }

      const pages = latestMaterial.extractedPages.filter((page) => page.text.trim().length > 0)
      if (pages.length === 0) {
        throw new Error('추출된 텍스트가 없습니다. OCR은 지원하지 않으므로 텍스트가 포함된 PDF를 선택해 주세요.')
      }

      const request: QuestionGenerationRequest = {
        materialId: latestMaterial.id,
        settings: { questionType, count: questionCount, difficulty },
        sourcePages: pages,
      }
      const result = await requestGeneratedQuestions(request, controller.signal)
      const pending: PendingGeneration = {
        questionSet: {
          ...result.questionSet,
          sourceFileName: latestMaterial.fileName,
          sourceDeletedAt: null,
        },
        questions: result.questions,
      }
      setPendingGeneration(pending)
      await persistGeneration(pending)
    } catch (error) {
      if (controller.signal.aborted) {
        setGenerationStatus('idle')
        setGenerationError('문제 생성을 취소했습니다. 저장된 문제는 없습니다.')
      } else {
        setGenerationStatus('failed')
        setGenerationError(
          error instanceof QuestionGenerationApiError || error instanceof Error
            ? error.message
            : '문제 생성에 실패했습니다. 잠시 후 다시 시도해 주세요.',
        )
      }
    } finally {
      if (requestController.current === controller) {
        requestController.current = null
      }
      generationLock.current = false
    }
  }

  const busyLabel =
    generationStatus === 'generating'
      ? 'AI가 문제를 생성하고 있습니다...'
      : generationStatus === 'saving'
        ? '문제를 이 브라우저에 저장하고 있습니다...'
        : generationStatus === 'complete'
          ? '문제 생성과 저장이 완료되었습니다.'
          : ''

  return (
    <div className="space-y-6">
      <PageHeader
        description={isLiveMode
          ? '저장된 학습자료에서 문제를 생성하고, 생성 결과는 이 브라우저에 저장합니다.'
          : '저장된 문제 세트를 확인하고 학습자료에 근거한 문제를 풀 수 있습니다.'}
        eyebrow={isLiveMode ? '학습 공간 · AI 문제 생성' : '학습 공간 · 문제 세트'}
        title={isLiveMode ? 'AI 문제 생성' : '문제 생성'}
      />

      {(materialsError || setsError) && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {materialsError || setsError}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-5 sm:p-7">
          <div>
            <h2 className="text-base font-bold">{isLiveMode ? '문제 생성 설정' : '준비된 문제 세트'}</h2>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              {isLiveMode
                ? 'AI는 선택한 자료의 추출 텍스트만 사용하며, PDF 원본은 전송하지 않습니다.'
                : '교안의 출처 근거를 확인할 수 있는 문제입니다. 이 세트는 미리 작성되었으며 OpenAI API 호출이나 PDF 텍스트 전송은 하지 않습니다.'}
            </p>
          </div>

          {materialsLoading ? (
            <p className="mt-6 text-sm text-ink-muted" role="status">학습자료를 불러오는 중입니다...</p>
          ) : !isLiveMode ? (
            <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/70 p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600">
                  <Icon name="sparkles" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-ink">7주차 교안 · 객관식 5문항 · 보통</h3>
                  <p className="mt-1 text-xs leading-5 text-ink-muted">
                    각 문항에 교안의 페이지 근거와 해설이 포함되어 있습니다.
                  </p>
                </div>
              </div>
              {weekSevenMaterial ? (
                <Button
                  className="mt-5"
                  disabled={sampleLoadStatus === 'loading' || isLoadingSets}
                  onClick={() => void openWeekSevenSampleSet()}
                >
                  {sampleLoadStatus === 'loading' ? '문제 세트 불러오는 중...' : '문제 세트 보기'}
                </Button>
              ) : (
                <div className="mt-5">
                  <p className="text-sm text-ink-muted">등록된 7주차 교안 PDF를 찾을 수 없습니다.</p>
                  <Button className="mt-3" onClick={() => onNavigate('materials')} variant="outline">
                    학습자료 관리로 이동
                    <Icon name="arrow-right" />
                  </Button>
                </div>
              )}
              {sampleLoadStatus === 'complete' && (
                <p className="mt-3 text-xs text-brand-800" role="status">
                  문제 세트를 IndexedDB에 저장했습니다. 이 세트는 미리 작성된 자료이며 AI API는 호출하지 않았습니다.
                </p>
              )}
              {sampleLoadError && (
                <p className="mt-3 text-sm text-rose-700" role="alert">{sampleLoadError}</p>
              )}
            </div>
          ) : availableMaterials.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-line bg-page/70 p-5 text-sm text-ink-muted">
              <p>문제를 생성할 수 있는 학습자료가 없습니다.</p>
              <p className="mt-1">먼저 텍스트 추출이 완료된 PDF를 등록해 주세요.</p>
              <Button className="mt-4" onClick={() => onNavigate('materials')} variant="outline">
                학습자료 등록하기
                <Icon name="arrow-right" />
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-medium text-ink" htmlFor="source-material">
                  학습자료
                  <select
                    className={fieldClassName}
                    disabled={isBusy}
                    id="source-material"
                    onChange={(event) => setMaterialId(event.target.value)}
                    value={selectedMaterialId}
                  >
                    {availableMaterials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.fileName} · {material.pageCount}페이지
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-2 text-sm font-medium text-ink" htmlFor="question-type">
                  문제 유형
                  <select
                    className={fieldClassName}
                    disabled={isBusy}
                    id="question-type"
                    onChange={(event) => setQuestionType(event.target.value as QuestionType)}
                    value={questionType}
                  >
                    <option value="multiple_choice">객관식</option>
                    <option value="true_false">OX</option>
                    <option value="short_answer">단답형</option>
                  </select>
                </label>

                <label className="grid gap-2 text-sm font-medium text-ink" htmlFor="question-count">
                  문항 수
                  <select
                    className={fieldClassName}
                    disabled={isBusy}
                    id="question-count"
                    onChange={(event) => setQuestionCount(Number(event.target.value) as 5 | 10 | 20)}
                    value={questionCount}
                  >
                    <option value={5}>5문제</option>
                    <option value={10}>10문제</option>
                    <option value={20}>20문제</option>
                  </select>
                </label>

                <label className="grid gap-2 text-sm font-medium text-ink" htmlFor="question-difficulty">
                  난이도
                  <select
                    className={fieldClassName}
                    disabled={isBusy}
                    id="question-difficulty"
                    onChange={(event) => setDifficulty(event.target.value as QuestionDifficulty)}
                    value={difficulty}
                  >
                    <option value="easy">쉬움</option>
                    <option value="medium">보통</option>
                    <option value="hard">어려움</option>
                  </select>
                </label>
              </div>

              <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
                <p className="text-sm font-semibold text-ink">외부 AI 전송 안내</p>
                <p className="mt-2 text-xs leading-5 text-ink-muted">
                  문제 생성을 요청하면 선택한 학습자료의 PDF 원본은 전송하지 않고, PDF.js로 추출한 페이지별 텍스트를 서버와 OpenAI API로 전송합니다. 민감하거나 외부 AI 처리에 동의할 수 없는 내용인지 확인해 주세요.
                </p>
                <label className="mt-3 flex items-start gap-2 text-xs leading-5 text-ink">
                  <input
                    checked={hasConfirmedDataTransfer}
                    className="mt-1 h-4 w-4 rounded border-line text-brand-600 focus:ring-brand-500"
                    disabled={isBusy}
                    onChange={(event) => setHasConfirmedDataTransfer(event.target.checked)}
                    type="checkbox"
                  />
                  <span>추출 텍스트가 문제 생성을 위해 서버와 OpenAI API로 전송되는 것에 동의합니다.</span>
                </label>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  className="w-full sm:w-auto"
                  disabled={isBusy || !hasConfirmedDataTransfer || !isLiveMode}
                  onClick={() => void generateQuestions()}
                >
                  <Icon name="sparkles" />
                  {generationStatus === 'generating' ? '문제 생성 중...' : '문제 생성하기'}
                </Button>
                {generationStatus === 'generating' && (
                  <Button onClick={() => requestController.current?.abort()} variant="outline">
                    생성 취소
                  </Button>
                )}
              </div>
              {generationStatus === 'generating' || generationStatus === 'saving' || generationStatus === 'complete' ? (
                <p className="mt-4 text-sm text-brand-700" role="status">{busyLabel}</p>
              ) : null}
              {generationError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
                  <p>{generationError}</p>
                  {pendingGeneration && (
                    <Button className="mt-3" onClick={() => void persistGeneration(pendingGeneration)} size="sm">
                      저장만 다시 시도
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </Card>

        <Card className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">저장된 문제 세트</h2>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                문제와 정답은 현재 브라우저의 IndexedDB에 저장됩니다.
              </p>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <Icon name="book" />
            </span>
          </div>

          {isLoadingSets ? (
            <p className="mt-6 text-sm text-ink-muted" role="status">저장된 문제 세트를 불러오는 중입니다...</p>
          ) : questionSets.length === 0 ? (
            <p className="mt-6 rounded-xl bg-page p-4 text-sm text-ink-muted">
              아직 생성된 문제 세트가 없습니다.
            </p>
          ) : (
            <ul className="mt-5 max-h-[26rem] space-y-2 overflow-y-auto">
              {questionSets.map((set) => (
                <li key={set.id}>
                  <button
                    aria-pressed={selectedSetId === set.id}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      selectedSetId === set.id
                        ? 'border-brand-300 bg-brand-50'
                        : 'border-line bg-white hover:bg-page'
                    }`}
                    onClick={() => setSelectedSetId(set.id)}
                    type="button"
                  >
                    <span className="block truncate text-sm font-semibold text-ink">{set.sourceFileName}</span>
                    {set.id === weekSevenSampleSetId && (
                      <span className="mt-1 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        교안 기반 예시
                      </span>
                    )}
                    <span className="mt-1 block text-xs text-ink-muted">
                      {questionTypeLabels[set.settings.questionType]} · {set.questionCount}문제 · {difficultyLabels[set.settings.difficulty]}
                    </span>
                    <span className="mt-1 block text-xs text-ink-subtle">{formatDate(set.createdAt)}</span>
                    {set.sourceDeletedAt && (
                      <span className="mt-2 inline-flex rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">
                        원본 자료가 삭제됨 · 문제 세트는 보존
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {selectedSet && (
        <section aria-labelledby="generated-questions-title" className="space-y-4">
          <div>
            <h2 className="text-lg font-bold" id="generated-questions-title">
              {selectedSet.id === weekSevenSampleSetId ? '준비된 문제 세트' : '생성된 문제'}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {selectedSet.sourceFileName} · {selectedSet.questionCount}문제
              {selectedSet.sourceDeletedAt ? ' · 원본 학습자료는 삭제되었습니다.' : ''}
            </p>
            {selectedSet.id === weekSevenSampleSetId && (
              <p className="mt-1 text-xs text-ink-muted">
                교안 내용을 바탕으로 미리 작성된 예시 문항이며, OpenAI API 생성 결과는 아닙니다.
              </p>
            )}
            <Button
              className="mt-3"
              onClick={() => onNavigate('practice', { questionSetId: selectedSet.id })}
              variant="outline"
            >
              이 문제 세트 풀기
              <Icon name="arrow-right" />
            </Button>
          </div>
          <div className="grid gap-5 xl:grid-cols-[0.7fr_1.3fr]">
            <Card className="p-4 sm:p-5">
              {loadedQuestions?.setId !== selectedSetId ? (
                <p className="text-sm text-ink-muted" role="status">문제 목록을 불러오는 중입니다...</p>
              ) : questions.length === 0 ? (
                <p className="text-sm text-ink-muted">문제 목록을 불러오지 못했거나 저장된 문제가 없습니다.</p>
              ) : (
                <ol className="space-y-2">
                  {questions.map((question) => (
                    <li key={question.id}>
                      <button
                        aria-pressed={selectedQuestionId === question.id}
                        className={`w-full rounded-xl border px-3 py-3 text-left text-sm ${
                          selectedQuestionId === question.id
                            ? 'border-brand-300 bg-brand-50 text-brand-800'
                            : 'border-line hover:bg-page'
                        }`}
                        onClick={() => setSelectedQuestionId(question.id)}
                        type="button"
                      >
                        <span className="mr-2 font-bold">{question.position}.</span>
                        <span>{question.prompt}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </Card>

            {selectedQuestion ? (
              <Card className="p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-brand-700">
                  <span className="rounded-full bg-brand-50 px-2.5 py-1">
                    {questionTypeLabels[selectedQuestion.type]}
                  </span>
                  <span>문제 {selectedQuestion.position}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold leading-7 text-ink">{selectedQuestion.prompt}</h3>

                {selectedQuestion.type === 'multiple_choice' && (
                  <ol className="mt-4 space-y-2">
                    {selectedQuestion.choices.map((choice, index) => (
                      <li
                        className={`rounded-xl border px-3 py-2.5 text-sm ${
                          choice.id === selectedQuestion.correctOptionId
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-line text-ink-muted'
                        }`}
                        key={choice.id}
                      >
                        {index + 1}. {choice.text}
                        {choice.id === selectedQuestion.correctOptionId ? ' · 정답' : ''}
                      </li>
                    ))}
                  </ol>
                )}

                <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
                  <p className="font-semibold">정답</p>
                  <p className="mt-1">{answerLabel(selectedQuestion)}</p>
                  {selectedQuestion.type === 'short_answer' && (
                    <p className="mt-1 text-xs text-emerald-800">
                      허용 답변: {selectedQuestion.acceptedAnswers.join(', ')}
                    </p>
                  )}
                </div>

                <div className="mt-4">
                  <p className="text-sm font-semibold text-ink">해설</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-ink-muted">
                    {selectedQuestion.explanation}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedQuestion.concepts.map((concept) => (
                    <span className="rounded-full bg-page px-2.5 py-1 text-xs text-ink-muted" key={concept}>
                      {concept}
                    </span>
                  ))}
                </div>

                <div className="mt-5 border-t border-line pt-4">
                  <p className="text-sm font-semibold text-ink">PDF 출제 근거</p>
                  <ul className="mt-2 space-y-2">
                    {selectedQuestion.evidence.map((evidence, index) => (
                      <li className="rounded-xl bg-page p-3 text-xs leading-5 text-ink-muted" key={`${evidence.pageNumber}-${index}`}>
                        <span className="font-semibold text-ink">p. {evidence.pageNumber}</span>
                        <p className="mt-1">“{evidence.quote}”</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            ) : (
              <Card className="p-7 text-sm text-ink-muted">
                선택한 세트의 문제를 불러오는 중입니다...
              </Card>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
