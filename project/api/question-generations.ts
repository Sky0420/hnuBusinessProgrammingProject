import type { IncomingMessage, ServerResponse } from 'node:http'
import { generateQuestions } from '../server/questionGeneration.ts'

export const config = { maxDuration: 60 }

interface ApiRequest extends IncomingMessage {
  body?: unknown
}

function clientIdentity(request: ApiRequest): string {
  const realIp = request.headers['x-real-ip']
  const forwardedFor = request.headers['x-forwarded-for']
  const forwardedIp = Array.isArray(forwardedFor)
    ? forwardedFor[forwardedFor.length - 1]
    : forwardedFor?.split(',').at(-1)?.trim()
  const ip = (typeof realIp === 'string' ? realIp : forwardedIp)?.slice(0, 100)

  return ip ? `ip:${ip}` : `ip:${request.socket.remoteAddress ?? 'unknown'}`
}

export default async function questionGenerationHandler(
  request: ApiRequest,
  response: ServerResponse,
): Promise<void> {
  response.setHeader('content-type', 'application/json; charset=utf-8')
  response.setHeader('cache-control', 'no-store')

  if (request.method !== 'POST') {
    response.setHeader('allow', 'POST')
    response.statusCode = 405
    response.end(JSON.stringify({
      error: { code: 'METHOD_NOT_ALLOWED', message: 'POST 요청만 지원합니다.', retryable: false },
    }))
    return
  }

  const result = await generateQuestions(request.body, clientIdentity(request))
  response.statusCode = result.status
  response.end(JSON.stringify(result.body))
}
