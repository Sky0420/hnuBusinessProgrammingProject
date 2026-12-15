import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { generateQuestions, type GenerationEnvironment } from './questionGeneration.ts'

function requestLimit(environment: GenerationEnvironment): number {
  const parsed = Number(environment.QUESTION_MAX_REQUEST_BYTES)
  return Number.isInteger(parsed) && parsed >= 10_000
    ? Math.min(parsed, 4_000_000)
    : 1_000_000
}

async function readJsonBody(request: IncomingMessage, maxBytes: number): Promise<unknown> {
  const chunks: Buffer[] = []
  let totalBytes = 0

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    totalBytes += buffer.byteLength
    if (totalBytes > maxBytes) {
      throw new Error('SOURCE_TOO_LARGE')
    }
    chunks.push(buffer)
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown
}

function sendJson(response: ServerResponse, status: number, body: unknown): void {
  response.statusCode = status
  response.setHeader('content-type', 'application/json; charset=utf-8')
  response.setHeader('cache-control', 'no-store')
  response.end(JSON.stringify(body))
}

export function questionGenerationDevApi(environment: GenerationEnvironment): Plugin {
  return {
    name: 'ai-study-mate-question-generation-api',
    configureServer(server) {
      server.middlewares.use('/api/question-generations', (request, response, next) => {
        if (request.method !== 'POST') {
          response.setHeader('allow', 'POST')
          sendJson(response, 405, {
            error: { code: 'METHOD_NOT_ALLOWED', message: 'POST 요청만 지원합니다.', retryable: false },
          })
          return
        }

        if (!request.headers['content-type']?.includes('application/json')) {
          sendJson(response, 415, {
            error: { code: 'INVALID_REQUEST', message: 'JSON 요청만 지원합니다.', retryable: false },
          })
          return
        }

        void readJsonBody(request, requestLimit(environment))
          .then((body) => generateQuestions(
            body,
            `dev:${request.socket.remoteAddress ?? 'local'}`,
            environment,
          ))
          .then((result) => sendJson(response, result.status, result.body))
          .catch((error: unknown) => {
            if (error instanceof Error && error.message === 'SOURCE_TOO_LARGE') {
              sendJson(response, 413, {
                error: {
                  code: 'SOURCE_TOO_LARGE',
                  message: '요청한 학습자료가 너무 큽니다.',
                  retryable: false,
                },
              })
              return
            }
            if (error instanceof SyntaxError) {
              sendJson(response, 400, {
                error: {
                  code: 'INVALID_REQUEST',
                  message: '요청 형식이 올바르지 않습니다.',
                  retryable: false,
                },
              })
              return
            }

            next(error)
          })
      })
    },
  }
}
