export type LearningAnswer = string | boolean

export interface LearningAttempt {
  id: string
  questionId: string
  questionSetId: string
  answer: LearningAnswer
  isCorrect: boolean
  elapsedSeconds: number
  attemptedAt: string
}

export type ReviewOutcome = 'incorrect' | 'correct-slow' | 'correct-fast'

export interface ReviewSchedule {
  questionId: string
  questionSetId: string
  lastAttemptId: string
  outcome: ReviewOutcome
  intervalDays: 1 | 2 | 4
  nextReviewAt: string
  updatedAt: string
}
