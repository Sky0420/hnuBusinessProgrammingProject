import assert from 'node:assert/strict'
import { test } from 'node:test'
import { generateQuestions, type GenerationEnvironment } from '../server/questionGeneration.ts'
import { validateGenerationResponse } from '../src/lib/questionValidation.ts'
import { resolveQuestionGenerationMode } from '../src/lib/questionGenerationMode.ts'
import { isAnswerCorrect } from '../src/lib/answerGrading.ts'
import { createReviewSchedule } from '../src/lib/reviewSchedule.ts'
import type {
  QuestionGenerationRequest,
  QuestionType,
} from '../src/types/question.ts'

const sourceText = '세포는 생명체의 구조적·기능적 기본 단위이다.'

function makeRequest(
  questionType: QuestionType = 'multiple_choice',
  count: 5 | 10 | 20 = 5,
): QuestionGenerationRequest {
  return {
    materialId: 'material-test-id',
    settings: { questionType, count, difficulty: 'medium' },
    sourcePages: [{ pageNumber: 1, text: sourceText }],
  }
}

function makeModelQuestion(type: QuestionType, index: number) {
  const common = {
    type,
    prompt: `세포의 기본 단위에 관한 확인 문제 ${index + 1}`,
    explanation: '원문에서 세포가 기본 단위라고 설명합니다.',
    concepts: ['세포'],
    evidence: [{ pageNumber: 1, quote: sourceText }],
  }

  if (type === 'multiple_choice') {
    return {
      ...common,
      choices: ['구조적·기능적 기본 단위', '기관계', '개체군', '생태계'],
      correctAnswerIndex: 0,
    }
  }
  if (type === 'true_false') {
    return { ...common, correctAnswer: true }
  }
  return {
    ...common,
    correctAnswer: '세포',
    acceptedAnswers: ['세포'],
  }
}

function mockOpenAi(
  questions: unknown[],
  status = 200,
): typeof fetch {
  return async () => new Response(
    JSON.stringify({
      output_text: JSON.stringify({ questions }),
    }),
    { status, headers: { 'content-type': 'application/json' } },
  )
}

const configuredEnvironment: GenerationEnvironment = {
  OPENAI_API_KEY: 'test-secret-not-a-real-key',
  OPENAI_MODEL: 'test-model',
  QUESTION_GENERATION_ENABLED: 'true',
}

test('세 문제 유형 모두 요청한 개수와 페이지 근거를 갖춘 저장 가능한 결과를 만든다', async () => {
  for (const type of ['multiple_choice', 'true_false', 'short_answer'] as const) {
    const request = makeRequest(type)
    const result = await generateQuestions(
      request,
      `type-test-${type}`,
      configuredEnvironment,
      mockOpenAi(Array.from({ length: 5 }, (_, index) => makeModelQuestion(type, index))),
    )

    assert.equal(result.status, 200)
    if (result.status !== 200) {
      continue
    }
    const validatedResponse = validateGenerationResponse(result.body, request)
    assert.equal(validatedResponse.questions.length, 5)
    assert.equal(validatedResponse.questionSet.questionCount, 5)
    assert.ok(validatedResponse.questions.every((question) => question.type === type))
    assert.ok(validatedResponse.questions.every((question) => question.evidence[0].quote === sourceText))
    const firstQuestion = validatedResponse.questions[0]
    if (type === 'multiple_choice') {
      assert.equal(firstQuestion.type, 'multiple_choice')
      if (firstQuestion.type === 'multiple_choice') {
        assert.equal(firstQuestion.choices.length, 4)
        assert.ok(firstQuestion.choices.some(
          (choice) => choice.id === firstQuestion.correctOptionId,
        ))
      }
    }
    if (type === 'short_answer') {
      assert.equal(firstQuestion.type, 'short_answer')
      if (firstQuestion.type === 'short_answer') {
        assert.ok(firstQuestion.acceptedAnswers.includes('세포'))
      }
    }
  }
})

test('문제 유형별로 제출 답안을 채점하고 단답형 허용 답변을 비교한다', () => {
  const multipleChoice = {
    id: 'mc-1',
    setId: 'set-1',
    position: 1,
    type: 'multiple_choice' as const,
    prompt: '정답을 고르세요.',
    choices: [{ id: 'a', text: '정답' }, { id: 'b', text: '오답' }],
    correctOptionId: 'a',
    explanation: '설명',
    concepts: [],
    evidence: [],
  }
  const trueFalse = {
    id: 'tf-1',
    setId: 'set-1',
    position: 2,
    type: 'true_false' as const,
    prompt: '참인가요?',
    correctAnswer: true,
    explanation: '설명',
    concepts: [],
    evidence: [],
  }
  const shortAnswer = {
    id: 'sa-1',
    setId: 'set-1',
    position: 3,
    type: 'short_answer' as const,
    prompt: '정답을 입력하세요.',
    correctAnswer: 'React 컴포넌트',
    acceptedAnswers: ['컴포넌트'],
    explanation: '설명',
    concepts: [],
    evidence: [],
  }

  assert.equal(isAnswerCorrect(multipleChoice, 'a'), true)
  assert.equal(isAnswerCorrect(multipleChoice, 'b'), false)
  assert.equal(isAnswerCorrect(trueFalse, true), true)
  assert.equal(isAnswerCorrect(trueFalse, false), false)
  assert.equal(isAnswerCorrect(shortAnswer, ' 컴포넌트 '), true)
  assert.equal(isAnswerCorrect(shortAnswer, '잘못된 답'), false)
})

test('풀이 정오답과 30초 기준에 따라 복습 일정을 정한다', () => {
  const attempt = {
    id: 'attempt-1',
    questionId: 'question-1',
    questionSetId: 'set-1',
    answer: 'choice-1',
    isCorrect: true,
    elapsedSeconds: 29,
    attemptedAt: '2026-12-16T00:00:00.000Z',
  }

  const fastCorrect = createReviewSchedule(attempt)
  assert.equal(fastCorrect.outcome, 'correct-fast')
  assert.equal(fastCorrect.intervalDays, 4)
  assert.equal(fastCorrect.nextReviewAt, '2026-12-20T00:00:00.000Z')

  const slowCorrect = createReviewSchedule({ ...attempt, elapsedSeconds: 30 })
  assert.equal(slowCorrect.outcome, 'correct-slow')
  assert.equal(slowCorrect.intervalDays, 2)

  const incorrect = createReviewSchedule({ ...attempt, isCorrect: false })
  assert.equal(incorrect.outcome, 'incorrect')
  assert.equal(incorrect.intervalDays, 1)
})

test('5개, 10개, 20개 요청은 각각 같은 개수의 문제만 성공으로 반환한다', async () => {
  for (const count of [5, 10, 20] as const) {
    const request = makeRequest('multiple_choice', count)
    const result = await generateQuestions(
      request,
      `count-test-${count}`,
      configuredEnvironment,
      mockOpenAi(Array.from({ length: count }, (_, index) => makeModelQuestion('multiple_choice', index))),
    )

    assert.equal(result.status, 200)
    if (result.status === 200) {
      assert.equal(result.body.questions.length, count)
      assert.equal(result.body.questionSet.questionCount, count)
    }
  }
})

test('OpenAI 키가 없으면 요청을 외부로 보내지 않고 설정 오류를 반환한다', async () => {
  let fetchCalled = false
  const fetcher: typeof fetch = async () => {
    fetchCalled = true
    return new Response()
  }

  const result = await generateQuestions(
    makeRequest(),
    'missing-key-test',
    { QUESTION_GENERATION_ENABLED: 'true' },
    fetcher,
  )

  assert.equal(result.status, 503)
  assert.equal(fetchCalled, false)
  if (result.status === 503) {
    assert.equal(result.body.error.code, 'AI_NOT_CONFIGURED')
  }
})

test('기본 설정은 문제 생성을 비활성화하고 라이브 모드에서만 API를 사용한다', async () => {
  assert.equal(resolveQuestionGenerationMode(undefined), 'disabled')
  assert.equal(resolveQuestionGenerationMode('disabled'), 'disabled')
  assert.equal(resolveQuestionGenerationMode('live'), 'live')

  let fetchCalled = false
  const result = await generateQuestions(
    makeRequest(),
    'disabled-mode-test',
    { OPENAI_API_KEY: 'test-secret-not-a-real-key' },
    async () => {
      fetchCalled = true
      return new Response()
    },
  )

  assert.equal(result.status, 503)
  assert.equal(fetchCalled, false)
  if (result.status === 503) {
    assert.equal(result.body.error.code, 'AI_DISABLED')
  }
})

test('요청보다 적은 문제, 필수 필드 누락, 중복 및 근거 불일치를 거부한다', async () => {
  const request = makeRequest()
  const shortResult = await generateQuestions(
    request,
    'short-count-test',
    configuredEnvironment,
    mockOpenAi(Array.from({ length: 4 }, (_, index) => makeModelQuestion('multiple_choice', index))),
  )
  assert.equal(shortResult.status, 422)
  if (shortResult.status === 422) {
    assert.equal(shortResult.body.error.code, 'INSUFFICIENT_QUESTIONS')
  }

  const missingFieldQuestions = Array.from({ length: 5 }, (_, index) => {
    const question = makeModelQuestion('multiple_choice', index)
    const { explanation: _explanation, ...withoutExplanation } = question
    return withoutExplanation
  })
  const missingFieldResult = await generateQuestions(
    request,
    'missing-field-test',
    configuredEnvironment,
    mockOpenAi(missingFieldQuestions),
  )
  assert.equal(missingFieldResult.status, 422)

  const duplicates = Array.from({ length: 5 }, (_, index) => ({
    ...makeModelQuestion('true_false', index),
    prompt: '같은 문제',
  }))
  const duplicateResult = await generateQuestions(
    makeRequest('true_false'),
    'duplicate-test',
    configuredEnvironment,
    mockOpenAi(duplicates),
  )
  assert.equal(duplicateResult.status, 422)
  if (duplicateResult.status === 422) {
    assert.equal(duplicateResult.body.error.code, 'DUPLICATE_QUESTIONS')
  }

  const invalidEvidence = Array.from({ length: 5 }, (_, index) => ({
    ...makeModelQuestion('true_false', index),
    evidence: [{ pageNumber: 1, quote: 'PDF에 없는 인용문' }],
  }))
  const evidenceResult = await generateQuestions(
    makeRequest('true_false'),
    'evidence-test',
    configuredEnvironment,
    mockOpenAi(invalidEvidence),
  )
  assert.equal(evidenceResult.status, 422)
})

test('OpenAI 오류, 잘못된 JSON 및 과도한 입력을 성공으로 처리하지 않는다', async () => {
  const invalidKey = await generateQuestions(
    makeRequest(),
    'invalid-key-test',
    configuredEnvironment,
    mockOpenAi([], 401),
  )
  assert.equal(invalidKey.status, 502)
  if (invalidKey.status === 502) {
    assert.equal(invalidKey.body.error.code, 'AI_AUTH_ERROR')
    assert.ok(!JSON.stringify(invalidKey.body).includes(configuredEnvironment.OPENAI_API_KEY!))
  }

  const quotaError = await generateQuestions(
    makeRequest(),
    'quota-error-test',
    configuredEnvironment,
    mockOpenAi([], 429),
  )
  assert.equal(quotaError.status, 429)
  if (quotaError.status === 429) {
    assert.equal(quotaError.body.error.code, 'AI_QUOTA_EXCEEDED')
  }

  const networkError = await generateQuestions(
    makeRequest(),
    'network-error-test',
    configuredEnvironment,
    async () => {
      throw new TypeError('network failure')
    },
  )
  assert.equal(networkError.status, 503)
  if (networkError.status === 503) {
    assert.equal(networkError.body.error.code, 'AI_NETWORK_ERROR')
    assert.ok(!JSON.stringify(networkError.body).includes(configuredEnvironment.OPENAI_API_KEY!))
  }

  const malformedJsonFetch: typeof fetch = async () => new Response(
    JSON.stringify({ output_text: '{not-json' }),
    { status: 200 },
  )
  const malformedJson = await generateQuestions(
    makeRequest(),
    'malformed-json-test',
    configuredEnvironment,
    malformedJsonFetch,
  )
  assert.equal(malformedJson.status, 502)

  const largeRequest = makeRequest()
  largeRequest.sourcePages[0].text = 'a'.repeat(1_001)
  const tooLarge = await generateQuestions(
    largeRequest,
    'large-source-test',
    { ...configuredEnvironment, QUESTION_MAX_SOURCE_CHARACTERS: '1000' },
    mockOpenAi([]),
  )
  assert.equal(tooLarge.status, 413)
})

test('기본 서버 요청 제한은 동일 인스턴스의 과도한 요청을 차단한다', async () => {
  const request = makeRequest()
  const environment = {
    ...configuredEnvironment,
    QUESTION_RATE_LIMIT_PER_MINUTE: '1',
  }
  const identity = `rate-limit-test-${crypto.randomUUID()}`
  const fetcher = mockOpenAi(Array.from({ length: 5 }, (_, index) => makeModelQuestion('multiple_choice', index)))

  const first = await generateQuestions(request, identity, environment, fetcher)
  const second = await generateQuestions(request, identity, environment, fetcher)

  assert.equal(first.status, 200)
  assert.equal(second.status, 429)
})
