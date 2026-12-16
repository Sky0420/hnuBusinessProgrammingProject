import { validateGenerationResponse } from './questionValidation'
import type {
  QuestionGenerationRequest,
  QuestionGenerationResponse,
} from '../types/question.ts'

export class QuestionGenerationApiError extends Error {
  readonly code: string
  readonly status: number
  readonly retryable: boolean

  constructor(
    message: string,
    code: string,
    status: number,
    retryable: boolean,
  ) {
    super(message)
    this.name = 'QuestionGenerationApiError'
    this.code = code
    this.status = status
    this.retryable = retryable
  }
}

export async function requestGeneratedQuestions(
  request: QuestionGenerationRequest,
  signal: AbortSignal,
): Promise<QuestionGenerationResponse> {
  let response: Response
  try {
    response = await fetch('/api/question-generations', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal,
      body: JSON.stringify(request),
    })
  } catch (error) {
    if (signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
      throw error
    }
    throw new QuestionGenerationApiError(
      '서버와 연결할 수 없습니다. 인터넷 연결과 개발 서버 상태를 확인해 주세요.',
      'AI_NETWORK_ERROR',
      0,
      true,
    )
  }

  let responseBody: unknown
  try {
    responseBody = await response.json()
  } catch {
    throw new QuestionGenerationApiError(
      '서버 응답을 읽지 못했습니다. 잠시 후 다시 시도해 주세요.',
      'INVALID_API_RESPONSE',
      response.status,
      response.status >= 500,
    )
  }

  if (!response.ok) {
    const body = isRecord(responseBody) && isRecord(responseBody.error)
      ? responseBody.error
      : undefined
    throw new QuestionGenerationApiError(
      typeof body?.message === 'string'
        ? body.message
        : '문제를 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      typeof body?.code === 'string' ? body.code : 'AI_PROVIDER_ERROR',
      response.status,
      typeof body?.retryable === 'boolean' ? body.retryable : response.status >= 500,
    )
  }

  return validateGenerationResponse(responseBody, request)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
