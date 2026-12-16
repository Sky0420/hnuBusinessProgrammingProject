import type { LearningAttempt, ReviewOutcome, ReviewSchedule } from '../types/learning.js'

export const reviewPolicy = {
  fastAnswerThresholdSeconds: 30,
  incorrectIntervalDays: 1,
  slowCorrectIntervalDays: 2,
  fastCorrectIntervalDays: 4,
} as const

export function createReviewSchedule(attempt: LearningAttempt): ReviewSchedule {
  let outcome: ReviewOutcome
  let intervalDays: ReviewSchedule['intervalDays']

  if (!attempt.isCorrect) {
    outcome = 'incorrect'
    intervalDays = reviewPolicy.incorrectIntervalDays
  } else if (attempt.elapsedSeconds < reviewPolicy.fastAnswerThresholdSeconds) {
    outcome = 'correct-fast'
    intervalDays = reviewPolicy.fastCorrectIntervalDays
  } else {
    outcome = 'correct-slow'
    intervalDays = reviewPolicy.slowCorrectIntervalDays
  }

  const nextReviewAt = new Date(
    new Date(attempt.attemptedAt).getTime() + intervalDays * 24 * 60 * 60 * 1000,
  ).toISOString()

  return {
    questionId: attempt.questionId,
    questionSetId: attempt.questionSetId,
    lastAttemptId: attempt.id,
    outcome,
    intervalDays,
    nextReviewAt,
    updatedAt: attempt.attemptedAt,
  }
}
