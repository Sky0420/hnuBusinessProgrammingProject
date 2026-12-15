import type { StudyMaterial } from '../types/studyMaterial'
import {
  openLocalDatabase,
  QUESTION_SETS_STORE,
  STUDY_MATERIALS_STORE,
} from './localDatabase'
import type { QuestionSet } from '../types/question'

function transactionError(error: DOMException | null, action: string): Error {
  if (error?.name === 'QuotaExceededError') {
    return new Error('브라우저 저장 공간이 부족합니다. 저장 공간을 확보한 뒤 다시 시도해 주세요.')
  }

  return new Error(`학습자료 ${action}에 실패했습니다. 브라우저 저장소를 확인한 뒤 다시 시도해 주세요.`)
}

export async function getStoredMaterials(): Promise<StudyMaterial[]> {
  const database = await openLocalDatabase()

  return new Promise<StudyMaterial[]>((resolve, reject) => {
    try {
      const transaction = database.transaction(STUDY_MATERIALS_STORE, 'readonly')
      const request = transaction.objectStore(STUDY_MATERIALS_STORE).getAll()
      let materials: StudyMaterial[] = []

      request.onsuccess = () => {
        materials = request.result as StudyMaterial[]
      }

      request.onerror = () => reject(transactionError(request.error, '목록 불러오기'))
      transaction.oncomplete = () => {
        resolve(materials.sort((left, right) => right.createdAt.localeCompare(left.createdAt)))
      }
      transaction.onerror = () => reject(transactionError(transaction.error, '목록 불러오기'))
      transaction.onabort = () => reject(transactionError(transaction.error, '목록 불러오기'))
    } catch (error) {
      reject(transactionError(error instanceof DOMException ? error : null, '목록 불러오기'))
    }
  })
}

export async function getStoredMaterial(id: string): Promise<StudyMaterial | undefined> {
  const database = await openLocalDatabase()

  return new Promise<StudyMaterial | undefined>((resolve, reject) => {
    try {
      const transaction = database.transaction(STUDY_MATERIALS_STORE, 'readonly')
      const request = transaction.objectStore(STUDY_MATERIALS_STORE).get(id)
      let material: StudyMaterial | undefined

      request.onsuccess = () => {
        material = request.result as StudyMaterial | undefined
      }
      request.onerror = () => reject(transactionError(request.error, '불러오기'))
      transaction.oncomplete = () => resolve(material)
      transaction.onerror = () => reject(transactionError(transaction.error, '불러오기'))
      transaction.onabort = () => reject(transactionError(transaction.error, '불러오기'))
    } catch (error) {
      reject(transactionError(error instanceof DOMException ? error : null, '불러오기'))
    }
  })
}

export async function saveStoredMaterial(material: StudyMaterial): Promise<void> {
  const database = await openLocalDatabase()

  return new Promise<void>((resolve, reject) => {
    try {
      const transaction = database.transaction(STUDY_MATERIALS_STORE, 'readwrite')
      transaction.objectStore(STUDY_MATERIALS_STORE).put(material)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transactionError(transaction.error, '저장'))
      transaction.onabort = () => reject(transactionError(transaction.error, '저장'))
    } catch (error) {
      reject(transactionError(error instanceof DOMException ? error : null, '저장'))
    }
  })
}

export async function deleteStoredMaterial(id: string): Promise<void> {
  const database = await openLocalDatabase()

  return new Promise<void>((resolve, reject) => {
    try {
      const transaction = database.transaction(
        [STUDY_MATERIALS_STORE, QUESTION_SETS_STORE],
        'readwrite',
      )
      const questionSets = transaction.objectStore(QUESTION_SETS_STORE)
      const relatedSetsRequest = questionSets.index('materialId').getAll(id)
      relatedSetsRequest.onsuccess = () => {
        const deletedAt = new Date().toISOString()
        for (const questionSet of relatedSetsRequest.result as QuestionSet[]) {
          if (questionSet.sourceDeletedAt === null) {
            questionSets.put({ ...questionSet, sourceDeletedAt: deletedAt })
          }
        }
      }
      transaction.objectStore(STUDY_MATERIALS_STORE).delete(id)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transactionError(transaction.error, '삭제'))
      transaction.onabort = () => reject(transactionError(transaction.error, '삭제'))
    } catch (error) {
      reject(transactionError(error instanceof DOMException ? error : null, '삭제'))
    }
  })
}
