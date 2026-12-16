export type QuestionGenerationMode = 'disabled' | 'live'

export function resolveQuestionGenerationMode(
  configuredMode: string | undefined,
): QuestionGenerationMode {
  return configuredMode === 'live' ? 'live' : 'disabled'
}
