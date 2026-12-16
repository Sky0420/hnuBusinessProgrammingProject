import type { GeneratedQuestion } from '../types/question.js'

export type SubmittedAnswer = string | boolean

function normalizeTextAnswer(answer: string): string {
  return answer.trim()
}

export function isAnswerCorrect(
  question: GeneratedQuestion,
  answer: SubmittedAnswer,
): boolean {
  if (question.type === 'multiple_choice') {
    return typeof answer === 'string' && answer === question.correctOptionId
  }

  if (question.type === 'true_false') {
    return typeof answer === 'boolean' && answer === question.correctAnswer
  }

  if (typeof answer !== 'string') {
    return false
  }

  const normalizedAnswer = normalizeTextAnswer(answer)
  return [question.correctAnswer, ...question.acceptedAnswers]
    .some((acceptedAnswer) => normalizeTextAnswer(acceptedAnswer) === normalizedAnswer)
}
