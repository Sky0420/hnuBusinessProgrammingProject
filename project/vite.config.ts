import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { questionGenerationDevApi } from './server/viteQuestionApi.ts'

const serverEnvironmentKeys = [
  'OPENAI_API_KEY',
  'OPENAI_MODEL',
  'OPENAI_MAX_OUTPUT_TOKENS',
  'QUESTION_GENERATION_ENABLED',
  'QUESTION_MAX_REQUEST_BYTES',
  'QUESTION_MAX_SOURCE_CHARACTERS',
  'QUESTION_RATE_LIMIT_PER_MINUTE',
  'QUESTION_RATE_LIMIT_WINDOW_MS',
  'QUESTION_API_TIMEOUT_MS',
] as const

export default defineConfig(({ mode }) => {
  const loadedEnvironment = loadEnv(mode, process.cwd(), '')
  const serverEnvironment: Record<string, string> = {}

  for (const key of serverEnvironmentKeys) {
    if (loadedEnvironment[key]) {
      serverEnvironment[key] = loadedEnvironment[key]
    }
  }

  return {
    plugins: [react(), questionGenerationDevApi(serverEnvironment)],
  }
})
