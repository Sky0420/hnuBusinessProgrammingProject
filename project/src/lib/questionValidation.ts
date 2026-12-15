import type {
  GeneratedQuestion,
  QuestionDraft,
  QuestionEvidence,
  QuestionGenerationRequest,
  QuestionGenerationResponse,
  QuestionType,
} from '../types/question.ts'

export type QuestionValidationCode =
  | 'INVALID_AI_RESPONSE'
  | 'INSUFFICIENT_QUESTIONS'
  | 'DUPLICATE_QUESTIONS'

export class QuestionValidationError extends Error {
  readonly code: QuestionValidationCode

  constructor(
    message: string,
    code: QuestionValidationCode = 'INVALID_AI_RESPONSE',
  ) {
    super(message)
    this.name = 'QuestionValidationError'
    this.code = code
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requiredString(
  value: unknown,
  label: string,
  maxLength: number,
): string {
  if (typeof value !== 'string' || value.trim().length === 0 || value.length > maxLength) {
    throw new QuestionValidationError(`${label} 항목이 없거나 허용 길이를 초과했습니다.`)
  }

  return value.trim()
}

function normalizedQuote(value: string): string {
  return value.normalize('NFC').replace(/\s+/g, ' ').trim().toLocaleLowerCase()
}

function normalizedQuestion(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase().replace(/[\s\p{P}\p{S}]/gu, '')
}

function parseStringArray(
  value: unknown,
  label: string,
  minLength: number,
  maxLength: number,
  itemMaxLength: number,
): string[] {
  if (!Array.isArray(value) || value.length < minLength || value.length > maxLength) {
    throw new QuestionValidationError(`${label} 항목 수가 올바르지 않습니다.`)
  }

  return value.map((item, index) => requiredString(item, `${label} ${index + 1}`, itemMaxLength))
}

function parseEvidence(
  value: unknown,
  sourcePages: QuestionGenerationRequest['sourcePages'],
): QuestionEvidence[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 3) {
    throw new QuestionValidationError('출제 근거가 없거나 허용 개수를 초과했습니다.')
  }

  const pagesByNumber = new Map(sourcePages.map((page) => [page.pageNumber, page.text]))

  return value.map((item) => {
    if (!isRecord(item) || typeof item.pageNumber !== 'number' || !Number.isInteger(item.pageNumber)) {
      throw new QuestionValidationError('출제 근거의 페이지 정보가 올바르지 않습니다.')
    }

    const pageText = pagesByNumber.get(item.pageNumber)
    const quote = requiredString(item.quote, '출제 근거 인용문', 500)

    if (!pageText || !normalizedQuote(pageText).includes(normalizedQuote(quote))) {
      throw new QuestionValidationError('출제 근거가 선택한 PDF 페이지의 내용과 일치하지 않습니다.')
    }

    return { pageNumber: item.pageNumber, quote }
  })
}

function parseQuestionDraft(
  value: unknown,
  expectedType: QuestionType,
  sourcePages: QuestionGenerationRequest['sourcePages'],
): QuestionDraft {
  if (!isRecord(value) || value.type !== expectedType) {
    throw new QuestionValidationError('요청한 유형과 다른 문제가 포함되어 있습니다.')
  }

  const common = {
    type: expectedType,
    prompt: requiredString(value.prompt, '문제 내용', 1000),
    explanation: requiredString(value.explanation, '해설', 2000),
    concepts: parseStringArray(value.concepts, '관련 개념', 1, 8, 120),
    evidence: parseEvidence(value.evidence, sourcePages),
  }

  if (expectedType === 'multiple_choice') {
    const choices = parseStringArray(value.choices, '선택지', 4, 4, 500)
    const distinctChoices = new Set(choices.map(normalizedQuestion))

    if (distinctChoices.size !== choices.length) {
      throw new QuestionValidationError('객관식 선택지에 중복 항목이 있습니다.')
    }
    if (
      typeof value.correctAnswerIndex !== 'number' ||
      !Number.isInteger(value.correctAnswerIndex) ||
      value.correctAnswerIndex < 0 ||
      value.correctAnswerIndex >= choices.length
    ) {
      throw new QuestionValidationError('객관식 정답 선택지가 올바르지 않습니다.')
    }

    return { ...common, type: expectedType, choices, correctAnswerIndex: value.correctAnswerIndex }
  }

  if (expectedType === 'true_false') {
    if (typeof value.correctAnswer !== 'boolean') {
      throw new QuestionValidationError('OX 문제의 정답은 참 또는 거짓이어야 합니다.')
    }

    return { ...common, type: expectedType, correctAnswer: value.correctAnswer }
  }

  const correctAnswer = requiredString(value.correctAnswer, '단답형 정답', 500)
  const acceptedAnswers = parseStringArray(value.acceptedAnswers, '허용 답변', 1, 10, 500)

  return { ...common, type: expectedType, correctAnswer, acceptedAnswers }
}

export function validateModelQuestions(
  value: unknown,
  request: QuestionGenerationRequest,
): QuestionDraft[] {
  if (!isRecord(value) || !Array.isArray(value.questions)) {
    throw new QuestionValidationError('AI 응답에 문제 목록이 없습니다.')
  }
  if (value.questions.length !== request.settings.count) {
    throw new QuestionValidationError(
      'AI가 요청한 문항 수와 다른 개수의 문제를 생성했습니다.',
      'INSUFFICIENT_QUESTIONS',
    )
  }

  const questions = value.questions.map((question) =>
    parseQuestionDraft(question, request.settings.questionType, request.sourcePages),
  )
  const uniquePrompts = new Set(questions.map((question) => normalizedQuestion(question.prompt)))

  if (uniquePrompts.size !== questions.length) {
    throw new QuestionValidationError('중복된 문제가 생성되었습니다.', 'DUPLICATE_QUESTIONS')
  }

  return questions
}

export function createQuestionRecords(
  drafts: QuestionDraft[],
  setId: string,
): GeneratedQuestion[] {
  return drafts.map((draft, index) => {
    const base = {
      id: crypto.randomUUID(),
      setId,
      position: index + 1,
      type: draft.type,
      prompt: draft.prompt,
      explanation: draft.explanation,
      concepts: draft.concepts,
      evidence: draft.evidence,
    }

    if (draft.type === 'multiple_choice') {
      const choices = draft.choices.map((text) => ({ id: crypto.randomUUID(), text }))
      return {
        ...base,
        type: draft.type,
        choices,
        correctOptionId: choices[draft.correctAnswerIndex].id,
      }
    }
    if (draft.type === 'true_false') {
      return { ...base, type: draft.type, correctAnswer: draft.correctAnswer }
    }

    return {
      ...base,
      type: draft.type,
      correctAnswer: draft.correctAnswer,
      acceptedAnswers: draft.acceptedAnswers,
    }
  })
}

export function validateGenerationResponse(
  value: unknown,
  request: QuestionGenerationRequest,
): QuestionGenerationResponse {
  if (!isRecord(value) || !isRecord(value.questionSet) || !Array.isArray(value.questions)) {
    throw new QuestionValidationError('서버 응답 형식이 올바르지 않습니다.')
  }

  const responseQuestions = value.questions
  const questionSet = value.questionSet
  const settings = questionSet.settings
  if (
    typeof questionSet.id !== 'string' ||
    questionSet.id.trim().length === 0 ||
    questionSet.materialId !== request.materialId ||
    typeof questionSet.createdAt !== 'string' ||
    Number.isNaN(Date.parse(questionSet.createdAt)) ||
    !isRecord(settings) ||
    settings.questionType !== request.settings.questionType ||
    settings.count !== request.settings.count ||
    settings.difficulty !== request.settings.difficulty ||
    questionSet.questionCount !== request.settings.count
  ) {
    throw new QuestionValidationError('서버 응답의 문제 세트 정보가 요청과 일치하지 않습니다.')
  }
  const questionSetId = questionSet.id

  if (responseQuestions.length !== request.settings.count) {
    throw new QuestionValidationError('서버 응답의 문제 수가 요청과 일치하지 않습니다.')
  }

  const drafts: QuestionDraft[] = []
  const responseIds: string[] = []
  const responseChoices: Array<Array<{ id: string; text: string }> | null> = []
  const responseCorrectOptionIds: Array<string | null> = []
  const ids = new Set<string>()

  for (const [index, item] of responseQuestions.entries()) {
    if (!isRecord(item) || typeof item.id !== 'string' || item.id.length === 0 || ids.has(item.id)) {
      throw new QuestionValidationError('문제 ID가 없거나 중복되었습니다.')
    }
    if (item.setId !== questionSetId || item.position !== index + 1) {
      throw new QuestionValidationError('문제와 문제 세트의 연결 정보가 올바르지 않습니다.')
    }
    ids.add(item.id)
    responseIds.push(item.id)

    if (item.type === 'multiple_choice') {
      if (!Array.isArray(item.choices)) {
        throw new QuestionValidationError('객관식 선택지가 없습니다.')
      }
      const choiceIds = new Set<string>()
      const choices = item.choices.map((choice) => {
        if (
          !isRecord(choice) ||
          typeof choice.id !== 'string' ||
          choice.id.trim().length === 0 ||
          choiceIds.has(choice.id)
        ) {
          throw new QuestionValidationError('객관식 선택지 ID가 없거나 중복되었습니다.')
        }
        choiceIds.add(choice.id)
        return { id: choice.id, text: requiredString(choice.text, '선택지', 500) }
      })
      const correctAnswerIndex = item.choices.findIndex(
        (choice) => isRecord(choice) && choice.id === item.correctOptionId,
      )
      if (correctAnswerIndex < 0) {
        throw new QuestionValidationError('객관식 정답이 선택지에 포함되어 있지 않습니다.')
      }
      responseChoices.push(choices)
      responseCorrectOptionIds.push(
        typeof item.correctOptionId === 'string' ? item.correctOptionId : null,
      )
      drafts.push({
        type: 'multiple_choice',
        prompt: requiredString(item.prompt, '문제 내용', 1000),
        explanation: requiredString(item.explanation, '해설', 2000),
        concepts: parseStringArray(item.concepts, '관련 개념', 1, 8, 120),
        evidence: parseEvidence(item.evidence, request.sourcePages),
        choices: choices.map((choice) => choice.text),
        correctAnswerIndex,
      })
      continue
    }

    if (item.type === 'true_false') {
      if (typeof item.correctAnswer !== 'boolean') {
        throw new QuestionValidationError('OX 문제의 정답은 참 또는 거짓이어야 합니다.')
      }
      responseChoices.push(null)
      responseCorrectOptionIds.push(null)
      drafts.push({
        type: 'true_false',
        prompt: requiredString(item.prompt, '문제 내용', 1000),
        explanation: requiredString(item.explanation, '해설', 2000),
        concepts: parseStringArray(item.concepts, '관련 개념', 1, 8, 120),
        evidence: parseEvidence(item.evidence, request.sourcePages),
        correctAnswer: item.correctAnswer,
      })
      continue
    }

    if (item.type === 'short_answer') {
      responseChoices.push(null)
      responseCorrectOptionIds.push(null)
      drafts.push({
        type: 'short_answer',
        prompt: requiredString(item.prompt, '문제 내용', 1000),
        explanation: requiredString(item.explanation, '해설', 2000),
        concepts: parseStringArray(item.concepts, '관련 개념', 1, 8, 120),
        evidence: parseEvidence(item.evidence, request.sourcePages),
        correctAnswer: requiredString(item.correctAnswer, '단답형 정답', 500),
        acceptedAnswers: parseStringArray(item.acceptedAnswers, '허용 답변', 1, 10, 500),
      })
      continue
    }

    throw new QuestionValidationError('서버 응답에 지원하지 않는 문제 유형이 있습니다.')
  }

  const validatedDrafts = validateModelQuestions({ questions: drafts }, request)
  const questionsWithResponseIds: GeneratedQuestion[] = validatedDrafts.map((draft, index) => {
    const base = {
      id: responseIds[index],
      setId: questionSetId,
      position: index + 1,
      prompt: draft.prompt,
      explanation: draft.explanation,
      concepts: draft.concepts,
      evidence: draft.evidence,
    }

    if (draft.type === 'multiple_choice') {
      const choices = responseChoices[index]
      const correctOptionId = responseCorrectOptionIds[index]
      if (!choices || !correctOptionId) {
        throw new QuestionValidationError('객관식 선택지 정보를 확인할 수 없습니다.')
      }
      return {
        ...base,
        type: draft.type,
        choices,
        correctOptionId,
      }
    }

    if (draft.type === 'true_false') {
      return { ...base, type: draft.type, correctAnswer: draft.correctAnswer }
    }

    return {
      ...base,
      type: draft.type,
      correctAnswer: draft.correctAnswer,
      acceptedAnswers: draft.acceptedAnswers,
    }
  })

  return {
    questionSet: {
      id: questionSetId,
      materialId: request.materialId,
      createdAt: questionSet.createdAt,
      settings: request.settings,
      questionCount: request.settings.count,
    },
    questions: questionsWithResponseIds,
  }
}
