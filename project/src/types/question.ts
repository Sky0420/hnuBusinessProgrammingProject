import type { ExtractedPage } from './studyMaterial.ts'

export type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer'
export type QuestionDifficulty = 'easy' | 'medium' | 'hard'

export interface QuestionGenerationSettings {
  questionType: QuestionType
  count: 5 | 10 | 20
  difficulty: QuestionDifficulty
}

export interface QuestionEvidence {
  pageNumber: number
  quote: string
}

interface QuestionBase {
  id: string
  setId: string
  position: number
  type: QuestionType
  prompt: string
  explanation: string
  concepts: string[]
  evidence: QuestionEvidence[]
}

export interface MultipleChoiceQuestion extends QuestionBase {
  type: 'multiple_choice'
  choices: Array<{ id: string; text: string }>
  correctOptionId: string
}

export interface TrueFalseQuestion extends QuestionBase {
  type: 'true_false'
  correctAnswer: boolean
}

export interface ShortAnswerQuestion extends QuestionBase {
  type: 'short_answer'
  correctAnswer: string
  acceptedAnswers: string[]
}

export type GeneratedQuestion =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | ShortAnswerQuestion

export interface QuestionSet {
  id: string
  materialId: string
  sourceFileName: string
  sourceDeletedAt: string | null
  createdAt: string
  settings: QuestionGenerationSettings
  questionCount: number
}

export interface QuestionGenerationRequest {
  materialId: string
  settings: QuestionGenerationSettings
  sourcePages: ExtractedPage[]
}

export interface QuestionGenerationResponse {
  questionSet: {
    id: string
    materialId: string
    createdAt: string
    settings: QuestionGenerationSettings
    questionCount: number
  }
  questions: GeneratedQuestion[]
}

interface QuestionDraftBase {
  type: QuestionType
  prompt: string
  explanation: string
  concepts: string[]
  evidence: QuestionEvidence[]
}

export interface MultipleChoiceQuestionDraft extends QuestionDraftBase {
  type: 'multiple_choice'
  choices: string[]
  correctAnswerIndex: number
}

export interface TrueFalseQuestionDraft extends QuestionDraftBase {
  type: 'true_false'
  correctAnswer: boolean
}

export interface ShortAnswerQuestionDraft extends QuestionDraftBase {
  type: 'short_answer'
  correctAnswer: string
  acceptedAnswers: string[]
}

export type QuestionDraft =
  | MultipleChoiceQuestionDraft
  | TrueFalseQuestionDraft
  | ShortAnswerQuestionDraft
