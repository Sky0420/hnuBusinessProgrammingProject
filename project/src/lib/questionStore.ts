import {
  openLocalDatabase,
  QUESTIONS_STORE,
  QUESTION_SETS_STORE,
  STUDY_MATERIALS_STORE,
} from './localDatabase'
import type { GeneratedQuestion, QuestionSet } from '../types/question'

function storageError(error: DOMException | null, action: string): Error {
  if (error?.name === 'QuotaExceededError') {
    return new Error('브라우저 저장 공간이 부족합니다. 저장 공간을 확보한 뒤 다시 시도해 주세요.')
  }

  return new Error(`문제 ${action}에 실패했습니다. 브라우저 저장소를 확인한 뒤 다시 시도해 주세요.`)
}

export async function getQuestionSets(): Promise<QuestionSet[]> {
  const database = await openLocalDatabase()

  return new Promise<QuestionSet[]>((resolve, reject) => {
    try {
      const transaction = database.transaction(QUESTION_SETS_STORE, 'readonly')
      const request = transaction.objectStore(QUESTION_SETS_STORE).getAll()
      let sets: QuestionSet[] = []

      request.onsuccess = () => {
        sets = request.result as QuestionSet[]
      }
      request.onerror = () => reject(storageError(request.error, '목록 불러오기'))
      transaction.oncomplete = () => {
        resolve(sets.sort((left, right) => right.createdAt.localeCompare(left.createdAt)))
      }
      transaction.onerror = () => reject(storageError(transaction.error, '목록 불러오기'))
      transaction.onabort = () => reject(storageError(transaction.error, '목록 불러오기'))
    } catch (error) {
      reject(storageError(error instanceof DOMException ? error : null, '목록 불러오기'))
    }
  })
}

export async function getQuestionsForSet(setId: string): Promise<GeneratedQuestion[]> {
  const database = await openLocalDatabase()

  return new Promise<GeneratedQuestion[]>((resolve, reject) => {
    try {
      const transaction = database.transaction(QUESTIONS_STORE, 'readonly')
      const request = transaction.objectStore(QUESTIONS_STORE).index('setId').getAll(setId)
      let questions: GeneratedQuestion[] = []

      request.onsuccess = () => {
        questions = request.result as GeneratedQuestion[]
      }
      request.onerror = () => reject(storageError(request.error, '불러오기'))
      transaction.oncomplete = () => {
        resolve(questions.sort((left, right) => left.position - right.position))
      }
      transaction.onerror = () => reject(storageError(transaction.error, '불러오기'))
      transaction.onabort = () => reject(storageError(transaction.error, '불러오기'))
    } catch (error) {
      reject(storageError(error instanceof DOMException ? error : null, '불러오기'))
    }
  })
}

export async function saveQuestionGeneration(
  questionSet: QuestionSet,
  questions: GeneratedQuestion[],
): Promise<QuestionSet> {
  if (questionSet.questionCount !== questions.length || questions.length === 0) {
    throw new Error('문제 세트와 저장할 문항 수가 일치하지 않습니다.')
  }
  if (questions.some((question) => question.setId !== questionSet.id)) {
    throw new Error('문제와 문제 세트의 연결 정보가 일치하지 않습니다.')
  }

  const database = await openLocalDatabase()

  return new Promise<QuestionSet>((resolve, reject) => {
    try {
      const transaction = database.transaction(
        [STUDY_MATERIALS_STORE, QUESTION_SETS_STORE, QUESTIONS_STORE],
        'readwrite',
      )
      const materialRequest = transaction.objectStore(STUDY_MATERIALS_STORE).get(questionSet.materialId)
      let setToSave = questionSet

      materialRequest.onsuccess = () => {
        if (!materialRequest.result) {
          setToSave = {
            ...questionSet,
            sourceDeletedAt: questionSet.sourceDeletedAt ?? new Date().toISOString(),
          }
        }

        transaction.objectStore(QUESTION_SETS_STORE).put(setToSave)
        const questionStore = transaction.objectStore(QUESTIONS_STORE)
        for (const question of questions) {
          questionStore.put(question)
        }
      }
      materialRequest.onerror = () => {
        transaction.abort()
      }
      transaction.oncomplete = () => resolve(setToSave)
      transaction.onerror = () => reject(storageError(transaction.error, '저장'))
      transaction.onabort = () => reject(storageError(transaction.error, '저장'))
    } catch (error) {
      reject(storageError(error instanceof DOMException ? error : null, '저장'))
    }
  })
}
