import {
  LEARNING_ATTEMPTS_STORE,
  openLocalDatabase,
  REVIEW_SCHEDULES_STORE,
} from './localDatabase'
import type { LearningAttempt, ReviewSchedule } from '../types/learning.js'

function storageError(error: DOMException | null, action: string): Error {
  if (error?.name === 'QuotaExceededError') {
    return new Error('학습 기록을 저장할 공간이 부족합니다. 브라우저 저장 공간을 확인해 주세요.')
  }

  return new Error(`학습 기록 ${action}에 실패했습니다. 브라우저 저장소를 확인한 뒤 다시 시도해 주세요.`)
}

export async function getLearningAttempts(): Promise<LearningAttempt[]> {
  const database = await openLocalDatabase()

  return new Promise<LearningAttempt[]>((resolve, reject) => {
    try {
      const transaction = database.transaction(LEARNING_ATTEMPTS_STORE, 'readonly')
      const request = transaction.objectStore(LEARNING_ATTEMPTS_STORE).getAll()
      let attempts: LearningAttempt[] = []

      request.onsuccess = () => {
        attempts = request.result as LearningAttempt[]
      }
      request.onerror = () => reject(storageError(request.error, '불러오기'))
      transaction.oncomplete = () => {
        resolve(attempts.sort((left, right) => right.attemptedAt.localeCompare(left.attemptedAt)))
      }
      transaction.onerror = () => reject(storageError(transaction.error, '불러오기'))
      transaction.onabort = () => reject(storageError(transaction.error, '불러오기'))
    } catch (error) {
      reject(storageError(error instanceof DOMException ? error : null, '불러오기'))
    }
  })
}

export async function getReviewSchedules(): Promise<ReviewSchedule[]> {
  const database = await openLocalDatabase()

  return new Promise<ReviewSchedule[]>((resolve, reject) => {
    try {
      const transaction = database.transaction(REVIEW_SCHEDULES_STORE, 'readonly')
      const request = transaction.objectStore(REVIEW_SCHEDULES_STORE).getAll()
      let schedules: ReviewSchedule[] = []

      request.onsuccess = () => {
        schedules = request.result as ReviewSchedule[]
      }
      request.onerror = () => reject(storageError(request.error, '불러오기'))
      transaction.oncomplete = () => {
        resolve(schedules.sort((left, right) => left.nextReviewAt.localeCompare(right.nextReviewAt)))
      }
      transaction.onerror = () => reject(storageError(transaction.error, '불러오기'))
      transaction.onabort = () => reject(storageError(transaction.error, '불러오기'))
    } catch (error) {
      reject(storageError(error instanceof DOMException ? error : null, '불러오기'))
    }
  })
}

export async function saveLearningRecord(
  attempt: LearningAttempt,
  schedule: ReviewSchedule,
): Promise<void> {
  if (
    attempt.elapsedSeconds < 0 ||
    schedule.lastAttemptId !== attempt.id ||
    schedule.questionId !== attempt.questionId ||
    schedule.questionSetId !== attempt.questionSetId
  ) {
    throw new Error('풀이 기록과 복습 일정의 연결 정보가 올바르지 않습니다.')
  }

  const database = await openLocalDatabase()

  return new Promise<void>((resolve, reject) => {
    try {
      const transaction = database.transaction(
        [LEARNING_ATTEMPTS_STORE, REVIEW_SCHEDULES_STORE],
        'readwrite',
      )
      transaction.objectStore(LEARNING_ATTEMPTS_STORE).put(attempt)
      transaction.objectStore(REVIEW_SCHEDULES_STORE).put(schedule)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(storageError(transaction.error, '저장'))
      transaction.onabort = () => reject(storageError(transaction.error, '저장'))
    } catch (error) {
      reject(storageError(error instanceof DOMException ? error : null, '저장'))
    }
  })
}
